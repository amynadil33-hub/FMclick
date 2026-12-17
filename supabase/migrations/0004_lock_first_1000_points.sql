-- Preserve the first 1,000 available points. Only points above that locked
-- balance may be used as store credit.

begin;

create or replace function public.post_sale(
  p_member_id uuid, p_receipt_no text, p_sale_total numeric, p_credit numeric
) returns public.loyalty_transactions
language plpgsql security definer set search_path = '' as $$
declare
  m public.members;
  v_receipt text := upper(btrim(p_receipt_no));
  v_tier text;
  v_cash numeric;
  v_earned numeric;
  v_tx public.loyalty_transactions;
begin
  perform public.require_role(array['staff', 'admin']);
  if v_receipt is null or v_receipt !~ '^[A-Z0-9][A-Z0-9/_-]{0,39}$' then raise exception 'invalid_receipt'; end if;
  if p_sale_total is null or p_sale_total <= 0 or p_sale_total > 1000000 or p_sale_total <> round(p_sale_total, 2) then
    raise exception 'invalid_total';
  end if;
  if p_credit is null or p_credit < 0 or p_credit <> round(p_credit, 2) then raise exception 'invalid_credit'; end if;

  select * into m from public.members where id = p_member_id for update;
  if not found then raise exception 'member_not_found'; end if;

  if p_credit > 0 and m.available_points <= 1000 then raise exception 'redemption_locked'; end if;
  if p_credit > least(p_sale_total, greatest(m.available_points - 1000, 0)) then
    raise exception 'credit_exceeds_limit';
  end if;

  -- Tier held at the start of the sale; earnings are on the amount paid after credit.
  v_tier := public.tier_for(m.lifetime_points);
  v_cash := p_sale_total - p_credit;
  v_earned := floor(v_cash * public.tier_rate(v_tier)) / 100;

  update public.members
  set available_points = available_points - p_credit + v_earned,
      lifetime_points = lifetime_points + v_earned
  where id = m.id
  returning * into m;

  insert into public.loyalty_transactions (
    member_id, kind, receipt_no, sale_total, credit_used, cash_due, points_earned,
    tier_at_sale, available_after, lifetime_after, staff_id, staff_name
  ) values (
    m.id, 'sale', v_receipt, p_sale_total, p_credit, v_cash, v_earned,
    v_tier, m.available_points, m.lifetime_points, auth.uid(), public.actor_name()
  ) returning * into v_tx;

  return v_tx;
exception when unique_violation then
  raise exception 'duplicate_receipt';
end;
$$;

update public.services
set summary = 'Earn points on every purchase, keep a locked balance of 1,000 points and use only additional points as store credit.'
where slug = 'rewards';

commit;
