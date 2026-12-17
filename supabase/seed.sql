-- FM CLICK starter content. Safe to re-run.
begin;

insert into public.site_settings (key, value) values
  ('contact', jsonb_build_object(
    'phone', '9883884',
    'whatsapp', '9741939',
    'email', 'Info.fmclick@gmail.com',
    'address', 'Dh. Kudahuvadhoo, Maldives',
    'openingHours', '',
    'mapUrl', ''
  )),
  ('loyaltyDhivehi', to_jsonb(''::text))
on conflict (key) do nothing;

insert into public.services (slug, title, summary, sort_order) values
  ('original', '100% original fragrances', 'Authentic perfumes from popular international brands, selected for everyday freshness, evening elegance and special occasions.', 1),
  ('gift-wrapping', 'Gift wrapping', 'Tell us who it is for and we will wrap your fragrance beautifully, ready for birthdays, weddings and Eid.', 2),
  ('delivery', 'Free delivery', 'Free delivery on your order. Message us on WhatsApp to confirm coverage for your island and the timing.', 3),
  ('rewards', 'FM CLICK Rewards', 'Earn points on every purchase, keep a locked balance of 1,000 points and use only additional points as store credit.', 4)
on conflict (slug) do nothing;

insert into public.gallery_images (title, caption, alt, category, image_url, sort_order)
select * from (values
  ('Inside FM CLICK', 'Gold-lit shelves and marble walls inside our Kudahuvadhoo shop.', 'Wide view of the FM CLICK shop interior with illuminated perfume shelves and a central display counter', 'store', '/images/interior-wide.jpg', 1),
  ('The perfume aisle', 'Rows of women''s and men''s fragrances along the main aisle.', 'Perfume aisle with gold shelves of bottles on the left and a display counter on the right', 'store', '/images/aisle.jpg', 2),
  ('Our storefront', 'Find the glowing FM CLICK sign on the street in Dh. Kudahuvadhoo.', 'FM CLICK perfume shop storefront at night with a gold illuminated sign', 'store', '/images/storefront-night.jpg', 3),
  ('Through the window', 'A look through the front window at the counter and displays.', 'View through the FM CLICK shop window showing the reception counter and lit perfume walls', 'store', '/images/storefront-window.jpg', 4),
  ('Featured designer shelf', 'Statement bottles from our designer collection.', 'Gold shelf of designer perfume bottles beneath a screen showing three decorative bottles', 'collection', '/images/shelf-jc.jpg', 5),
  ('Signature women''s shelf', 'Floral and fruity favourites, beautifully boxed.', 'Shelf of women''s perfumes in pink, gold and amber bottles', 'collection', '/images/shelf-citrus.jpg', 6),
  ('Men''s fragrance wall', 'Fresh aquatic and woody scents for men.', 'Wall of men''s fragrances in blue and black boxes on gold-framed shelves', 'collection', '/images/corner-blue.jpg', 7),
  ('Display counter', 'Try a bottle at the counter before you choose.', 'Close view of perfume bottles on the tiered display counter', 'collection', '/images/counter-closeup.jpg', 8),
  ('Front counter collection', 'New arrivals and gift sets at the front counter.', 'Tiered front counter of perfume bottles and gift boxes under shop displays', 'collection', '/images/front-counter.jpg', 9),
  ('Branded perfume samples', 'Sample sizes poured from our labelled dispensers.', 'Wall of labelled FM CLICK perfume dispensers above rows of small sample vials', 'samples', '/images/dispensers-wall.jpg', 10),
  ('Sample bar', 'Members collect their tier samples here.', 'Perfume dispenser bar beside a Davidoff Cool Water display', 'samples', '/images/dispensers-coolwater.jpg', 11)
) as v(title, caption, alt, category, image_url, sort_order)
where not exists (select 1 from public.gallery_images);

-- Optional demo members, clearly labelled. Delete with:
--   delete from public.members where is_demo;
insert into public.members (full_name, phone, lifetime_points, available_points, enrolled_channel, is_demo) values
  ('Ibrahim Demo', '7770002', 1250, 999, 'store', true),
  ('Mariyam Demo', '7770003', 1180, 1000, 'store', true),
  ('Hassan Demo', '7770004', 240, 240, 'store', true)
on conflict (phone) do nothing;

commit;
