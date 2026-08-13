-- =========================================================
-- MATRIMONY WEBSITE — LINK IMPORTED PHOTOS
-- Maps each imported profile's full_name to its original photo
-- filename and links it via profile_photos, assuming the file
-- has already been uploaded to the profile-photos Storage
-- bucket under the same filename (see public/imported-photos/).
-- =========================================================

with mapping (full_name, storage_path) as (
  values
  ('प्रणाली निवृत्ती भोर', '11111_face_1.jpg'),
  ('अपेक्षा दिलीप डोमसे', '11112_face_2.jpg'),
  ('कु. श्रुती दत्तात्रय डुंबरे', '11113_face_1.jpg'),
  ('निकिता भगवान पोखरकर', '11114_face_2.jpg'),
  ('कु. श्रद्धा नवनाथ भगत', '11116_face_2.jpg'),
  ('कु प्रतिक्षा रामदास खंडागळे', '11119_face_3.jpg'),
  ('कु. हर्षदा किसन जाधव', 'JF11121-face.jpeg'),
  ('- प्रियांका बाळशिराम पिंगळे', 'JF11122 -face.jpeg'),
  ('स्नेहल शिवाजी रकळे', 'JF11126 -face.jpeg'),
  ('उत्कर्षा कैलास शिंदे', 'JF11135 -face.jpeg'),
  ('पूजा काळुराम कोतवाल', 'JF11136 -face.jpeg'),
  ('कु. अश्विनी सुधाकर सेंद', 'JF11137-face.jpeg'),
  ('अक्षरा योगेश घुले', 'JF11139 -face.jpeg'),
  ('सुचिता संजीव निकम', 'JF11140-face.jpeg'),
  ('सोनल सुरेश फडके', 'JF11141-face.jpeg'),
  ('रोहिणी प्रदीप फडके', 'JF11142 -face.jpeg'),
  ('मयुरी बाबू थोरावे', 'JF11143-face.jpeg'),
  ('सुकन्या कैलास गोरडे', 'JF11144 -face.jpeg'),
  ('निकिता अर्जुन वाकडे', 'JF11145-face.jpeg'),
  ('भाग्यश्री अशोक नेतेवकर', 'JF11146-face.jpeg'),
  ('कु. वैष्णवी प्रमोद कोरे', 'JF11147-face.jpeg'),
  ('प्राजक्ता बाळासाहेब फाफळे', 'JF11148-face.jpeg'),
  ('कु. पूनम बाबुराव घाडो', 'poonam_baburao_ghado.jpeg'),
  ('कु. तेजश्री भाऊसाहेब शेळके', 'JF11150-face.jpeg'),
  ('कु. अर्चना रामदास धोत्रे', 'JF11151-face.jpeg'),
  ('कु. सुप्रिया संजय तानपुरे', 'JF11152-face.jpeg'),
  ('कविता विनायक जाधव', 'JF11153-face.jpeg'),
  ('दिव्या दिलीप शेळार', 'JF11154-face.jpeg'),
  ('कु. प्राजक्ता रोहिदास मोरे', 'JF11155-face.jpeg'),
  ('शिवांजली मंगेश दुंबरे', 'JF11156-face.jpeg'),
  ('सरस्वती अरुण सोलाट', 'JF11157-face.jpeg'),
  ('सोनल सुभाष कोकाटे', 'JF11158-face.jpeg'),
  ('मृणाली रामदास काळे', 'JF11159-face.jpeg'),
  ('कु. आश्विनी मोहन घोडे', 'JF11160-face.jpeg'),
  ('कु. तेजश्री विजयकुमार मगर', 'JF11161-face.jpeg'),
  ('सायली रविंद्र काकडे', 'JF11162-face.jpeg'),
  ('कु. ज्योती एकनाथ पिंगळे', 'JF11163-face.jpeg'),
  ('अंकिता हरिश्चंद्र जाधव', 'JF11164-face.jpeg'),
  ('वृषाली नंदकिशोर शिंदे', 'JF11165-face.jpeg'),
  ('कु. पूजा बाळू शिंदे', 'JF11166-face.jpeg'),
  ('डॉ. श्वेता सयाजीराव चिखले', 'JF11167-face.jpeg'),
  ('कु. सुरभी संजय भोर', 'JF11169-face.jpeg'),
  ('उत्कर्षा धुलिदास वाणी', 'JF11170-face.jpeg'),
  ('अंकिता महादेव जाधव', 'JF11171-face.jpeg'),
  ('पल्लवी वसंत धुळवळे', 'JF11172-face.jpeg'),
  ('साक्षी सुनील रोकडे', 'JF11173-face.jpeg'),
  ('दीपिका पांडुरंग भोर', 'JF11174-face.jpeg'),
  ('कोमल राजाराम फाफळे', 'JF11175-face.jpeg'),
  ('रोहिणी दिलीप मुढळे', 'JF11176-face.jpeg'),
  ('प्रतीक्षा बालासाहेब गुंजाळ', 'JF11177-face.jpeg'),
  ('पूर्वा आनंद दुंडे', 'JF11178-face.jpeg'),
  ('अंकिता संजय ढाकले', 'JF11179-face.jpeg'),
  ('माधवी भाऊसाहेब शेगुळे', 'JF11180-face.jpeg')
)
insert into profile_photos (profile_id, storage_path, is_primary)
select p.id, m.storage_path, true
from profiles p
join mapping m on p.full_name = m.full_name
where not exists (
  select 1 from profile_photos existing where existing.profile_id = p.id
);
