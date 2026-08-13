-- Import of 4 biodata profiles from uploaded images.
-- NOTE: heights converted from feet/inches to cm (approximate).
-- NOTE: "कुलदैवत" (family deity) has no dedicated column in this schema
--       (distinct from "देवक"), so it's folded into about_me where present.
-- NOTE: profile #4 (Reshma Bhor) had no divorce marker in the source
--       image, so profile_type is set to 'female' / 'Never Married' —
--       double-check this assumption before activating her profile.
-- All rows are inserted as is_active = false; review and flip to true
-- (and add photos) before they go live.

with inserted as (
  insert into profiles (
    profile_type, full_name, date_of_birth, gender, marital_status,
    country, state, city, area,
    education, occupation, company, income_lpa,
    height_cm, weight_kg,
    religion, caste, blood_group, complexion,
    rashi, gan, nadi, nakshatra, devak, gotra,
    birth_place, birth_time,
    father_name, father_occupation, mother_name, mother_occupation,
    brother, sister, mama, relatives, native_place,
    partner_expectations, about_me, is_active
  ) values
  (
    'divorced_female', 'डॉ. प्राची शिवाजी लोहोटे', '1994-03-22', 'Female', 'Divorced',
    'India', 'Maharashtra', 'मुंबई', 'घाटकोपर (प.), जिवदया लेन',
    'B.D.S. (Dentist)', 'मेडिकल ऑफिसर, सोमय्या हॉस्पिटल, सायन', null, null,
    155, null,
    'Hindu', 'हिंदू मराठा', 'A+', 'गोरा',
    'मिथुन', 'देवगण', 'आद्य', null, 'पाचपाली', 'विष्णूवृद्य',
    'घाटकोपर मुंबई', 'मंगळवार पहाटे ४.३५ वा.',
    'श्री. शिवाजी विठोबा लोहोटे', 'सेवानिवृत्त (बी.एस.एन.एल.)', 'सौ. कल्पना शिवाजी लोहोटे', 'सेवानिवृत्त शिक्षिका',
    'फार्मासिस्ट (वहिनी: शिक्षिका)', 'डॉक्टर - बी.ए.एम.एस. (विवाहित)', 'श्री. आनंद गोविंद वायकर (मु.पो. हिवरे खुर्द, ता. जुन्नर, जि. पुणे)',
    'वायकर, गावडे, देवकर, आमले, भिसे, शेरकर', 'मु.पो. डिंगोरे, ता. जुन्नर, जि. पुणे',
    'उच्चशिक्षित, सुसंस्कृत, समजस, निर्व्यसनी, मुंबई मध्ये राहणारा असावा',
    'कुलदैवत: जेजुरी खंडोबा', false
  ),
  (
    'divorced_female', 'सुवर्णा रावसाहेब जोंधळे', '1991-03-06', 'Female', 'Divorced',
    'India', 'Maharashtra', 'कल्याण', null,
    'बी कॉम, एम कॉम (मुंबई युनिव्हर्सिटी); MS-CIT, Tally, Certified Industrial Accounting Course, Eng. Typing',
    'Senior Accountant', 'लॉजिस्टिक्स कंपनी, मुलुंड मुंबई', 5,
    157, null,
    'Hindu', '96 कुळी मराठा', null, 'सावळा',
    null, null, null, null, null, null,
    'कल्याण, जि. ठाणे, मुंबई', 'रात्री 10.35 वा.',
    'श्री रावसाहेब बापूराव जोंधळे', null, 'सौ पदमा रावसाहेब जोंधळे', null,
    'कु हरीश रावसाहेब जोंधळे (M.Com, IDFC First Bank)', '3 बहिणी (सर्व विवाहित)',
    'श्री भाऊराव विठ्ठल सातपुते व श्री माधव विठ्ठल सातपुते (सुकेवाडी संगमनेर)',
    'काका: विश्वनाथ, मोहन, लहानू, भाऊसाहेब बापूराव जोंधळे; नातेवाईक: थिटामे, देशमुख, गायधनी, जोरे, थोरात, गुंजाळ, वाळुंज, सातपुते, भोकनाळ, हासे',
    'कोकणगाव, ता. संगमनेर, जि. अहमदनगर',
    'अनुरूप, सम/उच्चशिक्षित, प्रथम विवाह किंवा घटस्फोटित (विना अपत्य); मूळगाव अहमदनगर/नाशिक/पुणे; नोकरी पुणे/मुंबई/नाशिक येथे असावी',
    'कुलदैवत: तुळजाभवानी माता', false
  ),
  (
    'divorced_female', 'किरण रामभाऊ शिवले', '1991-07-26', 'Female', 'Divorced',
    'India', 'Maharashtra', 'खेड', 'किवळे',
    '12th', 'Data Entry Operator', null, null,
    145, null,
    'Hindu', '96 कुळी मराठा', null, 'गहुवर्णा',
    'मकर', 'मानुष्य', null, null, 'सौंदडीचा वेल', null,
    'राजगुरुनगर (खेड)', 'रात्री 11 वा ४५ मि.',
    'श्री. रामभाऊ महाद्र शिवले', null, 'सौ. अलका रामभाऊ शिवले', null,
    'कु. कुणाल रामभाऊ शिवले (Extc. Engineer, Jr. Assistant Z.P. Pune)', null,
    'श्री शिवाजी विठोबा शेलार (Retd. S.P. Kolhapur); श्री श्रावण विठोबा शेलार (Retd S.T.I); श्री माणिक विठोबा शेलार (Business)',
    'शेलार, गारगोटे, फुटाणे, एरंडे, शिंदे, काळे, जगताप, पाटोळे', 'किवळे ता. खेड जि. पुणे',
    null, 'कुलदैवत: खंडोबा', false
  ),
  (
    'female', 'रेश्मा शिवाजी भोर', '1984-11-08', 'Female', 'Never Married',
    'India', 'Maharashtra', 'मुंबई', 'गोरेगाव (प.)',
    'T.Y.B.A.', 'Self Employed, Tuition Income', null, null,
    160, 45,
    'Hindu', null, 'O+', 'Fair',
    'मेष', 'देवगण', 'आद्य', 'अश्विनी', 'वासनसडी पाचपाळी', null,
    'नारायणगाव', '12:30 AM',
    'शिवाजी नाथा भोर', 'Auto Driver', 'शारदा शिवाजी भोर', null,
    null, null, null,
    'पाटे, घांगाळे, घुले, भालेराव, दांगट, थोरात, काळे', 'नारायणगाव',
    null, 'कुलदैवत: जेजुरीचा खंडोबा', false
  )
  returning id, full_name
)
insert into profile_private (profile_id, phone_number)
select id,
  case full_name
    when 'डॉ. प्राची शिवाजी लोहोटे' then '8779643359'
    when 'सुवर्णा रावसाहेब जोंधळे' then '9324868731'
    when 'किरण रामभाऊ शिवले' then '9833417080'
    when 'रेश्मा शिवाजी भोर' then '9773957376'
  end
from inserted;
