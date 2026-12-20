// shared/data.exercises.js

// Symptom tag sources (P2-1): Fatty Liver -> moderate aerobic + resistance only (ACSM 2023 guidance: >=150 min/week moderate aerobic, 2 resistance days;
// low-intensity activity is not expected to reduce liver fat). Memory Loss / Cognitive Decline -> WHO 2019 'Risk reduction of cognitive decline and dementia':
// physical activity recommended for adults with normal cognition (strong, moderate evidence); wording must say risk reduction, not treatment.
// (physician reviewed): Symptom tag mappings verified against ACSM 2023 / WHO 2019. Acute red-flag symptoms (e.g., Chest Pain, Fever) are NOT backfilled — movement-plan.js pauses exercise recommendations and advises medical evaluation instead.
// "Senior Citizen" in a contraindications list is a derived flag (derivedFlags in shared/utils.js, age >= SENIOR_AGE = 65), not a picker symptom: the item is hidden for seniors and the label is not printed on the card.
// (physician reviewed): Removed from Farmer's Walk, Shadow Boxing, and Static Lunge — gate by functional/clinical risk instead and keep these visible with safety/modification notes. Reserve hard age hiding for high-impact plyometrics or high-fall-risk movements.
window.EXERCISES = [
  // --- MUSCULOSKELETAL & POSTURE ---
  // 1
  {
    "exercise": "Cat-Cow Stretch",
    "aka": "Marjaryasana-Bitilasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Gently mobilises the spine, relieves desk tension, and improves posture.",
    "extended_info": "Think of this as a gentle massage for your spine. By slowly arching and rounding your back in rhythm with your breath, you pump fluid into the spinal discs and release the 'hunched' tension that builds up from staring at screens all day.",
    "video_url": "https://www.youtube.com/watch?v=YCJ498mYxWs", // Source: Siddhi Yoga
    "symptoms": ["Back Pain", "Neck Pain", "Poor Posture", "Slouching", "Joint Stiffness"],
    "contraindications": ["Carpal Tunnel", "Sports Injury", "Recent Surgery / Injury"]
  },
  // 2
  {
    "exercise": "Wall Push-Ups",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Foundational Strength",
    "gender": "All",
    "age": "All", 
    "intensity": "Moderate",
    "equipment": "Wall",
    "note": "Builds upper body strength with very low stress on joints.",
    "extended_info": "A perfect starting point if floor push-ups feel too heavy on your wrists or shoulders. It builds the chest and core strength you need for everyday pushing movements, like opening heavy doors, without joint strain.",
    "video_url": "https://www.youtube.com/watch?v=w-yZiHFt6SA", // Source: Saurabh Bothra
    "symptoms": ["Muscle Weakness", "Fatigue", "Poor Posture", "Weak Core"],
    "contraindications": ["Frozen Shoulder", "Shoulder Pain", "Carpal Tunnel"]
  },
  // 3
  {
    "exercise": "Glute Bridges",
    "aka": "Setubandhasana",
    "profile": "Low Risk",
    "movement_type": "Core & Lower Body",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "Activates the posterior chain to counteract prolonged sitting and support the knees.",
    "extended_info": "When we sit all day, our glute (butt) muscles essentially 'go to sleep.' This move wakes them up. Strong glutes act like powerful shock absorbers for your knees and lower back every time you take a step.",
    "video_url": "https://www.youtube.com/watch?v=nRwkgZZ55_A", // Source: Ayush CYP
    "symptoms": ["Back Pain", "Knee Pain", "Hip Pain", "Weak Core", "Sciatica"],
    "contraindications": ["Pregnancy Discomfort", "Recent Surgery / Injury"]
  },
  // 4
  {
    "exercise": "Towel Scrunches / Calf Stretches",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Foot & Ankle Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Towel",
    "note": "Strengthens the arch of the foot and stretches the Achilles tendon.",
    "extended_info": "Our feet contain dozens of tiny muscles that rarely get a workout in modern shoes. Stretching the calves and using your toes to pull a towel rebuilds the foot arch, which is foundational for relieving calf tightness and plantar fasciitis.",
    "video_url": "https://www.youtube.com/watch?v=CPF1nTrrQSg", // Source: Saurabh Bothra
    "symptoms": ["Plantar Fasciitis", "Leg Pain", "Leg Cramps", "Balance Issues", "Foot Pain", "Toe Pain"],
    "contraindications": ["Sprain", "Strain", "Recent Surgery / Injury"]
  },
  
  // --- ENERGY, SLEEP, HEAD & NEUROLOGICAL ---
  
  // 5
  {
    "exercise": "Box Breathing",
    "aka": "Sama Vritti Pranayama",
    "profile": "Cardiometabolic;Cardiovascular;Low Risk",
    "movement_type": "Breathwork & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A 4-4-4-4 breathing technique to down-regulate the nervous system and lower cortisol.",
    "extended_info": "Inhale for 4 seconds, hold for 4, exhale for 4, hold empty for 4. This specific rhythm acts like a manual override switch for your nervous system, instantly lowering your heart rate and cutting through mental fog.",
    "video_url": "https://www.youtube.com/watch?v=8TTABLdGCKI", // Source: Saurabh Bothra
    "symptoms": ["Insomnia", "Stress", "Anxiety", "Brain Fog", "High Blood Pressure", "Heart Palpitations"],
    "contraindications": ["Shortness of Breath", "Asthma"]
  },
  // 6
  {
    "exercise": "Legs Up the Wall",
    "aka": "Viparita Karani",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Restorative Yoga",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Wall",
    "note": "Improves venous return, calms the nervous system, and relieves swollen ankles.",
    "extended_info": "Gravity pulls blood and lymphatic fluid down into our legs all day. Elevating them against a wall passively drains this fluid back toward the heart, instantly reducing ankle swelling and deeply resting the cardiovascular system.",
    "video_url": "https://www.youtube.com/watch?v=TzahhHZvOks", // Source: Siddhi Yoga
    "symptoms": ["Insomnia", "Poor Circulation", "Edema", "Swelling", "Varicose Veins", "Fatigue", "Burnout"],
    "contraindications": ["Vertigo", "High Blood Pressure", "Glaucoma"]
  },
  // 7
  {
    "exercise": "Chin Tucks (Neck Retractions)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Corrects forward-head posture that leads to tension headaches.",
    "extended_info": "For every inch your head tilts forward to look at a screen, it adds 10 pounds of pressure to your neck. A chin tuck (pulling your head straight back, making a 'double chin') resets this alignment and immediately relieves neck tension.",
    "video_url": "https://www.youtube.com/watch?v=3ctIwvT823s", // Source: Bob & Brad (PT)
    "symptoms": ["Neck Pain", "Migraine", "Headache", "Poor Posture", "Brain Fog"],
    "contraindications": ["Vertigo", "Recent Surgery / Injury"]
  },

  // --- DIGESTIVE & CORE ---
  // 8
  {
    "exercise": "Supine Spinal Twist",
    "aka": "Supta Matsyendrasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Gently massages abdominal organs to stimulate digestion and relieve lower back tightness.",
    "extended_info": "Lying on your back and dropping your knees to one side acts like wringing out a wet towel. It relieves tightness in the lower back muscles while the gentle compression helps move trapped gas through the digestive tract.",
    "video_url": "https://www.youtube.com/watch?v=3qUuzZUck7I", // Source: Siddhi Yoga
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Indigestion", "Back Pain"],
    "contraindications": ["Pregnancy Discomfort", "Recent Surgery / Injury", "Hernia"]
  },
  
  // --- HORMONAL, METABOLIC & REPRODUCTIVE ---
  // 9
  {
    "exercise": "Transverse Abdominis (TvA) Breathing",
    "aka": "",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Core & Pelvic Floor",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Safely rebuilds deep core strength without causing intra-abdominal pressure.",
    "extended_info": "Unlike sit-ups, which only work the outer muscles, TvA breathing engages the deepest layer of your core. By exhaling and drawing your belly button toward your spine, you build a natural 'corset' that protects your lower back and pelvic floor.",
    "video_url": "https://www.youtube.com/watch?v=Ielt7Mj-F_I", // Source: CCGI (Clinical PT)
    "symptoms": ["Postpartum Recovery", "Weak Core", "Back Pain", "Frequent Urination"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 10
  {
    "exercise": "Child's Pose",
    "aka": "Shashakasana",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Restorative Yoga",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Releases tension in the lower back and pelvic region; excellent for menstrual cramping.",
    "extended_info": "This resting posture gently stretches the hips, thighs, and ankles while calming the brain. Because it compresses the abdomen and stretches the lower back, it is highly effective at relieving the deep aches associated with menstrual cramping.",
    "video_url": "https://www.youtube.com/watch?v=zLro1VTkEnI",  // Source: Ayush CYP
    "symptoms": ["Menstrual Pain", "PCOS", "Back Pain", "Stress", "Anxiety"],
    "contraindications": ["Knee Pain", "Arthritis"]
  },
  
  // 11
  {
    "exercise": "Brisk Steady-State Walk",
    "aka": "LISS Cardio",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Cardio & Metabolic",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "A 20-minute brisk walk to improve insulin sensitivity and safely manage cortisol.",
    "extended_info": "A steady, brisk walk that raises your breathing while still letting you hold a conversation. It builds your aerobic endurance and helps your muscles absorb blood sugar without spiking your body's stress hormones (cortisol).",
    "video_url": "https://www.youtube.com/watch?v=Fds75EgxR_Y", 
    "video_search_term": "",
    "symptoms": ["PCOS", "Diabetes", "Obesity", "Overweight", "Low Energy", "Depression", "High Blood Pressure", "Fatty Liver", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Plantar Fasciitis", "Knee Pain", "Recovery Fatigue"]
  },
  
  // --- RESPIRATORY & AGE-SPECIFIC ---
  // 12
  {
    "exercise": "Pursed-Lip Breathing",
    "aka": "",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Respiratory Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Helps control breathing rate and keeps airways open longer to improve oxygen exchange.",
    "extended_info": "Inhaling through the nose and exhaling slowly through pursed lips (as if blowing out a candle). This creates a slight back-pressure in your lungs, keeping your airways open longer and making each breath much more efficient.",
    "video_url": "https://www.youtube.com/watch?v=7kpJ0QlRss4", 
    "video_search_term": "",
    "symptoms": ["Shortness of Breath", "Asthma", "Bronchitis", "Anxiety"],
    "contraindications": []
  },

  // 13
  {
    "exercise": "Chair Squats",
    "aka": "Utkatasana Variation",
    "profile": "Age Specific;Metabolic",
    "movement_type": "Foundational Strength",
    "gender": "All",
    "age": "All", 
    "intensity": "Moderate",
    "equipment": "Chair",
    "note": "Builds leg strength and balance safely using a chair for support.",
    "extended_info": "Simply practicing sitting down and standing back up from a chair. It builds the essential thigh and glute strength needed for daily independence, protecting your knees from taking unnecessary strain.",
    "video_url": "https://www.youtube.com/watch?v=UFNw116cpfk",  // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Osteoporosis", "Obesity", "Fatty Liver", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Severe Knee Pain", "Arthritis"]
  },
  
  // --- POSTURE & DESK WORKER REHAB ---
  // 14
  {
    "exercise": "Wall Angels",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Wall",
    "note": "Counters the 'hunched' desk posture by activating upper back muscles and opening the chest.",
    "extended_info": "Standing with your back flat against a wall and sliding your arms up and down. It forces your upper back muscles to work against the 'slumped' posture we develop from looking at phones and computers all day.",
    "video_url": "https://www.youtube.com/watch?v=1UU4VvklQ44", 
    "video_search_term": "",
    "symptoms": ["Shoulder Pain", "Neck Pain", "Poor Posture", "Slouching"],
    "contraindications": ["Frozen Shoulder", "Sports Injury", "Sprain", "Strain"]
  },
  // 15
  {
    "exercise": "Doorway Pectoral Stretch",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Mobility & Posture",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Doorway",
    "note": "Releases tight chest muscles that pull the shoulders forward during prolonged sitting.",
    "extended_info": "Using a doorway to gently stretch your chest. When we sit for hours, our chest muscles shorten and pull our shoulders forward, which causes upper back pain. This stretch directly reverses that tightness.",
    "video_url": "https://www.youtube.com/watch?v=B9uY01NoqBg", 
    "video_search_term": "",
    "symptoms": ["Poor Posture", "Slouching", "Neck Pain", "Stress"],
    "contraindications": ["Frozen Shoulder", "Rotator Cuff Tear"]
  },
  // 16
  {
    "exercise": "Wrist Flexor & Extensor Stretches",
    "aka": "Manibandha Naman",
    "profile": "Low Risk",
    "movement_type": "Joint Care",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Relieves tension in the forearms and wrists from heavy typing and mouse usage.",
    "extended_info": "Gently pulling your fingers back, and then pointing them down. It releases the tight forearm tendons caused by endless typing and texting, which helps prevent carpal tunnel and repetitive strain injuries.",
    "video_url": "https://www.youtube.com/watch?v=qRvBbzvxfd4", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Carpal Tunnel", "Joint Stiffness", "Numbness or Tingling"],
    "contraindications": ["Arthritis", "Sprain"]
  },
  
  // --- CORE STABILITY & BACK PAIN ---
  // 17
  {
    "exercise": "Bird-Dog",
    "aka": "Dandayamana Bharmanasana",
    "profile": "Low Risk",
    "movement_type": "Core Stability",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Mat",
    "note": "Builds deep core and spinal stability without putting pressure on the lower back.",
    "extended_info": "On all fours, extending your opposite arm and leg. It trains your core to keep your spine perfectly stable while your limbs move—this is the exact core function needed to prevent lower back injuries in daily life.",
    "video_url": "https://www.youtube.com/watch?v=GPovf3hFEEk", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Back Pain", "Weak Core", "Balance Issues", "Sciatica"],
    "contraindications": ["Knee Pain", "Sprain"]
  },
  // 18
  {
    "exercise": "Knee Hugs to Chest",
    "aka": "Pavanamuktasana",
    "profile": "Low Risk",
    "movement_type": "Lower Back Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "Gently decompresses the lower spine and relieves tension in the lower back and glutes.",
    "extended_info": "Lying on your back and pulling your knees into your chest. The pressure of your thighs against your belly physically massages your digestive tract, helping push trapped gas and bloating out of your system while stretching the lower back.",
    "video_url": "https://www.youtube.com/watch?v=9ZpfX9aipgI", // Source: Ayush C
    "video_search_term": "",
    "symptoms": ["Sciatica", "Back Pain", "Leg Pain", "Joint Stiffness", "Bloating", "Constipation"],
    "contraindications": ["Hip Pain", "Recent Surgery / Injury", "Pregnancy Discomfort"]
  },
  
  // --- CIRCULATION & BONE DENSITY ---
  // 19
  {
    "exercise": "Ankle Pumps",
    "aka": "Goolf Naman",
    "profile": "Cardiovascular;Age Specific",
    "movement_type": "Circulation",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Promotes blood flow from the lower legs back to the heart; can be done seated or lying down.",
    "extended_info": "Moving your foot up and down at the ankle. This simple movement acts like a manual pump for your 'second heart' (your calf muscles), physically pushing pooled blood and fluid from your lower legs back up to your heart.",
    "video_url": "https://www.youtube.com/watch?v=CPF1nTrrQSg", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Poor Circulation", "Edema", "Swelling", "Leg Cramps", "Diabetes"],
    "contraindications": ["Sprain", "Strain"]
  },
  // 20
  {
    "exercise": "Single Leg Stand",
    "aka": "Eka Padasana Prep",
    "profile": "Age Specific;Low Risk",
    "movement_type": "Balance & Bone Density",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Crucial for preventing falls and maintaining neural pathways for balance as we age.",
    "extended_info": "Practicing standing on one leg while lightly holding a chair. Physical balance degrades quickly as we age if we don't use it. This simple drill reinforces the brain-body connection required to prevent falls.",
    "video_url": "https://www.youtube.com/watch?v=obP26s-h4Bc", // Source: Saurabh Bothra
    "video_search_term": "",
    "symptoms": ["Balance Issues", "Osteoporosis", "Muscle Weakness"],
    "contraindications": ["Vertigo", "Fainting / Passing Out"]
  },
  // 21
  {
    "exercise": "Wall Sits",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Isometric Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Wall",
    "note": "Builds isometric leg strength and bone density with minimal joint movement.",
    "extended_info": "Sitting against a wall as if in an invisible chair. Because you aren't moving up and down, it safely builds dense thigh muscle and bone strength without grinding or stressing the knee joints.",
    "video_url": "https://www.youtube.com/watch?v=cWTZ8Am1Ee0", 
    "video_search_term": "",
    "symptoms": ["Osteoporosis", "Muscle Weakness", "Obesity"],
    "contraindications": ["Knee Pain", "Arthritis"]
  },

  // --- NERVOUS SYSTEM, HEAD & MENTAL HEALTH ---
  // 22
  {
    "exercise": "Upper Trapezius Stretch",
    "aka": "Greeva Sanchalana Variation",
    "profile": "Low Risk",
    "movement_type": "Tension Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Targets the thick muscles connecting the neck and shoulders where stress is commonly held.",
    "extended_info": "Gently tilting your ear toward your shoulder. The 'traps' are the muscles where we physically hold our emotional stress. Stretching them releases tension headaches and prevents your shoulders from creeping up to your ears.",
    "video_url": "https://www.youtube.com/watch?v=0P0khjYKNlQ", // Source: Saurabh Bothra (Neck Mobility)
    "video_search_term": "",
    "symptoms": ["Headache", "Migraine", "Neck Pain", "Stress", "Anxiety"],
    "contraindications": ["Recent Surgery / Injury", "Sports Injury"]
  },
  // 23
  {
    "exercise": "Deep Diaphragmatic Breathing",
    "aka": "Adham Pranayama",
    "profile": "Cardiometabolic;Cardiovascular;Low Risk",
    "movement_type": "Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Shifts the body from 'fight or flight' into 'rest and digest' mode by stimulating the vagus nerve.",
    "extended_info": "Breathing deep into your belly rather than shallowly into your chest. This physically pushes on the vagus nerve, sending a biological signal to your brain to immediately lower your blood pressure and stop producing stress hormones.",
    "video_url": "https://www.youtube.com/watch?v=OtHPzU0-t2Y", // Source: Saurabh Bothra (12-Min Breathing)
    "video_search_term": "",
    "symptoms": ["Stress", "Anxiety", "Acid Reflux", "High Blood Pressure", "Indigestion", "Heart Palpitations"],
    "contraindications": []
  },
  // 24
  {
    "exercise": "Yoga Nidra",
    "aka": "Yoga Nidra (Body Scan)",
    "profile": "Cardiometabolic;Low Risk",
    "movement_type": "Deep Rest",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A guided physiological relaxation technique proven to lower cortisol and improve sleep architecture.",
    "extended_info": "Often called 'yogic sleep.' You lie perfectly still while mentally scanning different parts of your body. It deeply rests the brain, and 30 minutes of Yoga Nidra is often equated to a 2-hour nap in terms of physical recovery.",
    "video_url": "https://www.youtube.com/watch?v=GX8TPloZLRQ",  // Source: Saurabh Bothra (10 Min Yog Nidra)
    "video_search_term": "",
    "symptoms": ["Insomnia", "Restlessness", "Depression", "Burnout", "Brain Fog", "Fatigue", "Mood Swings"],
    "contraindications": []
  },

  // --- REPRODUCTIVE & DIGESTIVE ---
  // 25
  {
    "exercise": "Kegel Exercises",
    "aka": "Mula Bandha / Ashwini Mudra",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Pelvic Health",
    "gender": "All",
    "age": "All", 
    "intensity": "Low",
    "equipment": "None",
    "note": "Strengthens the pelvic floor muscles to support bladder control and core stability.",
    "extended_info": "Squeezing the muscles you would use to stop the flow of urine. It acts like a hammock holding up your pelvic organs. Strengthening it prevents leaks when you sneeze or laugh, and speeds up postpartum recovery.",
    "video_url": "https://www.youtube.com/watch?v=7z3dIupRStI", // Source: Saurabh Bothra (Kegel Exercises)
    "video_search_term": "",
    "symptoms": ["Frequent Urination", "Postpartum Recovery", "Pregnancy Discomfort", "Weak Core"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 26
  {
    "exercise": "Seated Figure-Four Stretch",
    "aka": "Eka Pada Utkatasana Prep",
    "profile": "Low Risk",
    "movement_type": "Hip Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Opens tight hips and relieves compression on the sciatic nerve without needing to get on the floor.",
    "extended_info": "Crossing one ankle over the opposite knee while seated. It targets the piriformis muscle deep in your hip. When this gets tight from sitting, it pinches the sciatic nerve, causing that sharp, shooting pain down your leg.",
    "video_url": "https://www.youtube.com/watch?v=KFzXh11pdCc", // Source: Saurabh Bothra (Chair Yoga)
    "video_search_term": "",
    "symptoms": ["Hip Pain", "Sciatica", "Back Pain", "Joint Stiffness", "Menstrual Pain"],
    "contraindications": ["Knee Pain", "Recent Surgery / Injury"]
  },
  // 27
  {
    "exercise": "Seated Spinal Twist",
    "aka": "Vakrasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Gently massages abdominal organs to stimulate digestion and relieve lower back tightness.",
    "extended_info": "Sitting tall and twisting to look over your shoulder. It relieves tightness in the lower back muscles while the gentle compression helps move trapped gas through the digestive tract without needing to get on the floor.",
    "video_url": "https://www.youtube.com/watch?v=Tpgi4Y3hgYo", // Source: Ayush CYP (Vakrasana)
    "video_search_term": "",
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Indigestion", "Back Pain"],
    "contraindications": ["Pregnancy Discomfort", "Recent Surgery / Injury", "Hernia"]
  },
  // 28
  {
    "exercise": "Seated Stationary Pedaling",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Metabolic Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Under-Desk Elliptical / Bike",
    "note": "Provides joint-friendly cardiovascular training to improve insulin sensitivity.",
    "extended_info": "Using a small pedal machine while sitting in a chair. It allows people with bad knees or balance issues to get their heart rate up, burn calories, and manage their blood sugar safely.",
    "video_url": "https://www.youtube.com/watch?v=UkXW1tKJyqc", // Source: Saurabh Bothra (Seated Stationary Pedaling)
    "video_search_term": "",
    "symptoms": ["Obesity", "Overweight", "High Cholesterol", "Diabetes", "Low Energy", "Fatty Liver"],
    "contraindications": ["Heart Palpitations", "Chest Pain", "Shortness of Breath"]
  },
 
  // --- WOMEN'S HEALTH & PELVIC FLOOR ---
  // 29
  {
    "exercise": "Pelvic Tilts",
    "aka": "Supta Kati Chakrasana Prep",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Core & Pelvic Health",
    "gender": "All", 
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "A safe, foundational movement to restore deep core function and relieve lower back pressure.",
    "extended_info": "Lying on your back with knees bent, you gently flatten your lower back against the floor and release. It creates tiny, safe movements in the lower spine that relieve the aching pressure of standing or carrying extra weight.",
    "video_url": "https://www.youtube.com/watch?v=GPovf3hFEEk", // Source: Saurabh Bothra (Core & Back)
    "video_search_term": "",
    "symptoms": ["Back Pain", "Postpartum Recovery", "Pregnancy Discomfort", "Menstrual Pain", "Weak Core"],
    "contraindications": ["Sprain", "Strain"]
  },
  // 30
  {
    "exercise": "Clamshells",
    "aka": "",
    "profile": "Female Specific;Age Specific",
    "movement_type": "Hip & Knee Stability",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Mat",
    "note": "Strengthens the gluteus medius, which is critical for stabilizing the pelvis and preventing knee cave.",
    "extended_info": "Lying on your side and opening your knees like a clamshell. It strengthens the muscle on the outside of your hip. If this muscle is weak, your knee will cave inward every time you walk or use stairs, leading to severe knee pain.",
    "video_url": "https://www.youtube.com/watch?v=vsQugiJgZZE",
    "video_search_term": "",
    "symptoms": ["Knee Pain", "Hip Pain", "Sciatica", "Muscle Weakness", "Balance Issues", "Menopause Symptoms"],
    "contraindications": ["Sports Injury", "Sprain"]
  },
  
  // --- SENIOR MOBILITY & BONE HEALTH ---
  // 31
  {
    "exercise": "Tai Chi / Qigong Weight Shifting",
    "aka": "",
    "profile": "Age Specific;Cardiovascular",
    "movement_type": "Balance & Fall Prevention",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Slow, mindful weight transfers that build joint resilience, balance, and lower blood pressure.",
    "extended_info": "This focuses on slow, gentle, flowing movements that safely train the nervous system to handle weight shifts. It is highly effective for building joint resilience and is a clinically proven method for preventing falls in seniors.",
    "video_url": "",
    "video_search_term": "Tai chi weight shifting for seniors Bob and Brad",
    "symptoms": ["Balance Issues", "Arthritis", "Joint Stiffness", "Stress", "High Blood Pressure", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Vertigo", "Fainting / Passing Out"]
  },
  // 32
  {
    "exercise": "Water Aerobics / Swimming",
    "aka": "",
    "profile": "Cardiometabolic;Age Specific",
    "movement_type": "Low-Impact Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Pool",
    "note": "Provides excellent cardiovascular and metabolic benefits while entirely offloading the joints.",
    "extended_info": "The buoyancy of the water supports your body weight, making it the perfect environment to move vigorously and get your heart rate up without causing impact stress to painful knees, hips, or the lower back.",
    "video_url": "",
    "video_search_term": "Water aerobics exercises for bad knees",
    "symptoms": ["Arthritis", "Knee Pain", "Hip Pain", "Obesity", "Overweight", "High Cholesterol", "Joint Stiffness", "Fatty Liver", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Skin Rash", "Eczema"]
  },
  // 33
  {
    "exercise": "Standing Calf Raises",
    "aka": "",
    "profile": "Cardiovascular;Age Specific",
    "movement_type": "Lower Leg Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair or Wall",
    "note": "Acts as a 'second heart' to pump blood back up the legs, reducing swelling and strengthening the ankles.",
    "extended_info": "Pushing up onto your toes forces the calf muscles to vigorously contract. Because the calves act as a 'second heart,' this squeezing motion actively pushes pooled blood and fluid out of your lower legs and back up toward your chest.",
    "video_url": "https://www.youtube.com/watch?v=CPF1nTrrQSg", 
    "symptoms": ["Poor Circulation", "Edema", "Swelling", "Balance Issues", "Plantar Fasciitis"],
    "contraindications": ["Leg Cramps", "Sprain", "Strain"]
  },
  
  // --- CORE STABILITY (Back Pain Prevention) ---
  // 34
  {
    "exercise": "Modified Plank",
    "aka": "Kumbhakasana Variation",
    "profile": "Metabolic;Low Risk",
    "movement_type": "Foundational Core",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Mat or Sturdy Chair",
    "note": "Builds anti-extension core strength to protect the spine, modified to protect the lower back.",
    "extended_info": "By holding your body in a straight line on an incline or resting on your knees, you teach your core muscles to brace like a natural corset. This builds deep stability to protect your spine without risking lower back strain.",
    "video_url": "https://www.youtube.com/watch?v=k1eqBkQQP3g",
    "video_search_term": "",
    "symptoms": ["Weak Core", "Poor Posture", "Muscle Weakness", "Obesity", "Slouching"],
    "contraindications": ["Carpal Tunnel", "Shoulder Pain", "Pregnancy Discomfort"]
  },
  // 35
  {
    "exercise": "Dead Bug",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Core Stability",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Mat",
    "note": "Trains the core to remain stable while the limbs move, highly recommended by physical therapists for back pain.",
    "extended_info": "Lying on your back and lowering opposite arms and legs toward the floor without letting your lower back arch. It trains your core to act as an anchor while your limbs are in motion, which is exactly how you prevent throwing out your back in daily life.",
    "video_url": "https://www.youtube.com/watch?v=GbSC02oU3To",
    "video_search_term": "",
    "symptoms": ["Weak Core", "Back Pain", "Slouching", "Balance Issues", "Sciatica"],
    "contraindications": ["Pregnancy Discomfort", "Postpartum Recovery"]
  },

  // --- POSTURE & DESK REHAB (Upper Body) ---
  // 36
  {
    "exercise": "Thoracic Extension",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Spinal Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Reverses the forward-hunch of desk work by gently mobilizing the mid-back.",
    "extended_info": "Sitting in a chair and gently leaning your upper back over the top edge. This directly counters the chronic forward-flexion of looking at computers and phones all day, opening the chest and restoring mobility to the mid-spine.",
    "video_url": "https://www.youtube.com/watch?v=uf5DPcn5QfM", 
    "symptoms": ["Poor Posture", "Slouching", "Back Pain", "Neck Pain", "Shoulder Pain"],
    "contraindications": ["Osteoporosis", "Frozen Shoulder"]
  },
  // 37
  {
    "exercise": "Resistance Band Pull-Aparts",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Resistance Band",
    "note": "Strengthens the rhomboids and rear deltoids to naturally pull the shoulders back into alignment.",
    "extended_info": "Holding a resistance band in front of you and pulling it apart across your chest. It wakes up and strengthens the upper back muscles that get weak and stretched out from slouching, naturally pulling your posture upright.",
    "video_url": "https://www.youtube.com/watch?v=bYsgk9SrJ48",
    "video_search_term": "",
    "symptoms": ["Poor Posture", "Slouching", "Shoulder Pain", "Muscle Weakness", "Neck Pain"],
    "contraindications": ["Frozen Shoulder", "Carpal Tunnel"]
  },
  // 38
  {
    "exercise": "Seated Neck Stretches",
    "aka": "Greeva Sanchalana",
    "profile": "Low Risk",
    "movement_type": "Tension Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Relieves tension headaches and stiffness caused by staring at screens.",
    "extended_info": "Gently tilting and turning the head stretches the thick muscles that run from your neck to your shoulders (the upper traps and levator scapulae). This releases the physical tension that directly triggers stress headaches.",
    "video_url": "https://www.youtube.com/watch?v=AxrsL4_obz0", 
    "symptoms": ["Neck Pain", "Headache", "Migraine", "Joint Stiffness", "Eye Strain"],
    "contraindications": ["Vertigo", "Fainting / Passing Out"]
  },
   
  // --- DIGESTIVE & RECOVERY ---
  // 39
  {
    "exercise": "Seated Spinal Twist",
    "aka": "Ardha Matsyendrasana",
    "profile": "Low Risk",
    "movement_type": "Mobility & Digestion",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Wrings out tension in the spine while gently compressing the abdomen to stimulate digestion.",
    "extended_info": "Sitting tall and twisting to look over your shoulder. This ringing motion helps hydrate the spinal discs and physically massages the digestive organs, which is highly effective for relieving trapped gas and constipation.",
    "video_url": "https://www.youtube.com/watch?v=51EqCa6ZGCw", 
    "video_search_term": "",
    "symptoms": ["Back Pain", "Joint Stiffness", "Constipation", "Indigestion", "Bloating"],
    "contraindications": ["Pregnancy Discomfort", "Hip Pain", "Sciatica"]
  },
  // 40
  {
    "exercise": "Foam Rolling (Legs & Back)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Myofascial Release",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Foam Roller",
    "note": "Self-massage technique that improves tissue elasticity and flushes out metabolic waste post-workout.",
    "extended_info": "Rolling your muscles over a dense foam cylinder applies direct pressure to tight fascia. It acts like a deep tissue massage, smoothing out painful muscle knots and accelerating recovery by flushing out metabolic waste.",
    "video_url": "https://www.youtube.com/watch?v=DzSU2FiFKTM",
    "video_search_term": "",
    "symptoms": ["Recovery Fatigue", "Overtraining", "Muscle Weakness", "Leg Pain", "Back Pain"],
    "contraindications": ["Bruising Easily", "Varicose Veins", "Osteoporosis"]
  },

  // --- RESPIRATORY & NEUROLOGICAL ---
  // 41
  {
    "exercise": "Alternate Nostril Breathing",
    "aka": "Nadi Shodhana Pranayama",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Breathwork & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Balances the left and right hemispheres of the brain, rapidly lowering heart rate and clearing mental fog.",
    "extended_info": "Gently closing one nostril, inhaling, and exhaling through the other in a rhythmic pattern. This technique forces you to slow your breath and has been clinically proven to lower blood pressure and stop panic attacks in their tracks.",
    "video_url": "https://www.youtube.com/watch?v=vlMaBtm_UCA", 
    "symptoms": ["Stress", "Anxiety", "Brain Fog", "Poor Concentration", "Headache", "High Blood Pressure", "Heart Palpitations"],
    "contraindications": ["Sinus Congestion", "Cold"]
  },
  // 42
  {
    "exercise": "Chair Pose",
    "aka": "Utkatasana",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Isometric Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "A powerful standing posture that builds heat, core stability, and deep leg strength.",
    "extended_info": "A powerful standing posture that builds heat, core stability, and deep leg strength. Bending the knees and sitting back as if into an invisible chair builds foundational power in the lower body without requiring high-impact movement.",
    "video_url": "https://www.youtube.com/watch?v=SWXIx5Sy4Qw",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Low Energy", "Overweight", "Poor Posture"],
    "contraindications": ["Knee Pain", "Arthritis", "Hip Pain"]
  },
  // 43
  {
    "exercise": "Gentle Walking (Nature / Green Space)",
    "aka": "",
    "profile": "Cardiometabolic;Low Risk",
    "movement_type": "Mental & Physical Baseline",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Unstructured outdoor walking without tracking metrics; proven to lower cortisol and improve mood.",
    "extended_info": "Unstructured outdoor walking without tracking metrics. Being in green spaces and moving at a relaxed pace has been proven to significantly lower cortisol, reduce anxiety, and improve overall mood and circadian rhythm.",
    "video_url": "",
    "video_search_term": "Benefits of walking outside Bob and Brad",
    "symptoms": ["Depression", "Burnout", "Stress", "Anxiety", "Insomnia", "Low Energy", "Emotional Eating", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["Plantar Fasciitis", "Severe Knee Pain", "Fever"]
  },
  
  // --- DESK WORKER: OCULAR & WRIST REHAB ---
  // 44
  {
    "exercise": "Palming (Eye Yoga)",
    "aka": "Bhramari Eye Relief",
    "profile": "Low Risk",
    "movement_type": "Ocular Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Rests the optic nerve and relieves ciliary muscle tension from prolonged screen time.",
    "extended_info": "Rubbing your hands together to create heat and gently cupping them over your closed eyes. This rests the optic nerve, blocks out all light stimulus, and relieves the tiny ciliary muscles strained by screen time.",
    "video_url": "https://www.youtube.com/watch?v=pqpoN1D4ahc", 
    "symptoms": ["Eye Strain", "Eye Dryness", "Headache", "Migraine", "Blurry Vision", "Brain Fog"],
    "contraindications": ["Skin Rash", "Skin Acne"]
  },
  // 45
  {
    "exercise": "Wrist Rolls & Finger Extensions",
    "aka": "Manibandha Chakra",
    "profile": "Low Risk",
    "movement_type": "Joint Care",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Flushes synovial fluid into the wrist joints and stretches contracted finger tendons.",
    "extended_info": "Slowly rolling the wrists in circles and stretching the fingers wide. This flushes synovial fluid into the wrist joints and stretches contracted finger tendons, highly effective for preventing carpal tunnel.",
    "video_url": "https://www.youtube.com/watch?v=qRvBbzvxfd4", 
    "symptoms": ["Carpal Tunnel", "Joint Stiffness", "Numbness or Tingling", "Sweaty Hands"],
    "contraindications": ["Arthritis", "Sprain", "Strain"]
  },

  // --- METABOLIC & FOUNDATIONAL STRENGTH ---
  // 46
  {
    "exercise": "Farmer's Walk (Loaded Carries)",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Full Body Strength & Core",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate to High",
    "equipment": "Dumbbells or Heavy Bags",
    "note": "A highly functional movement that builds grip, core stability, and cardiovascular endurance.",
    "extended_info": "Picking up heavy dumbbells or bags in each hand and walking with perfect posture. It is a highly functional movement that builds incredible grip strength, core stability, and cardiovascular endurance simultaneously. Tip: start with light weights (or water bottles), stand tall, walk on a clear flat path, and avoid holding your breath.",
    "video_url": "https://www.youtube.com/watch?v=p5MNNosenJc",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Weak Core", "Osteoporosis", "Poor Posture", "Obesity", "Diabetes", "PCOS", "Fatty Liver"],
    "contraindications": ["Sciatica", "Recent Surgery / Injury", "Hernia", "High Blood Pressure"]
  },
  // 47
  {
    "exercise": "Incline Push-Ups",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Foundational Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Sturdy Table/Counter",
    "note": "Builds chest and core strength safely without the heavy joint load of floor push-ups.",
    "extended_info": "Performing a push-up with your hands elevated on a sturdy counter or table. This builds chest, shoulder, and core strength safely without placing the heavy joint load on the wrists and shoulders that floor push-ups do.",
    "video_url": "https://www.youtube.com/watch?v=w-yZiHFt6SA", 
    "symptoms": ["Muscle Weakness", "Osteoporosis", "Weak Core", "Slouching", "Low Energy"],
    "contraindications": ["Shoulder Pain", "Frozen Shoulder", "Carpal Tunnel", "Sprain"]
  },
  // 48
  {
    "exercise": "Step-Ups",
    "aka": "",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Lower Body Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Stairs or Low Stool",
    "note": "Builds unilateral leg strength and improves daily functional mobility.",
    "extended_info": "Stepping up onto a low stool or the first stair of a staircase, one leg at a time. It builds unilateral (single-leg) strength and improves the daily functional mobility required for climbing stairs safely.",
    "video_url": "https://www.youtube.com/watch?v=dQqApCGd5Ss",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Poor Circulation", "Diabetes", "Leg Pain"],
    "contraindications": ["Plantar Fasciitis", "Knee Pain", "Vertigo", "Balance Issues"]
  },

  // --- PELVIC, LOWER BACK & SPINAL RELIEF ---
  // 49
  {
    "exercise": "Deep Squat",
    "aka": "Malasana",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Pelvic Health & Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "None",
    "note": "Relaxes the pelvic floor, opens the hips, and naturally assists with bowel movements.",
    "extended_info": "Dropping the hips down low between the heels. This primal resting position relaxes the pelvic floor, aggressively opens tight hips, and physically aligns the digestive tract to naturally assist with bowel movements.",
    "video_url": "https://www.youtube.com/watch?v=J-66jqJcJ2g", 
    "symptoms": ["Constipation", "Hemorrhoids", "Menstrual Pain", "Pregnancy Discomfort", "Hip Pain"],
    "contraindications": ["Knee Pain", "Sciatica", "Recent Surgery / Injury"]
  },
  // 50
  {
    "exercise": "Supine 90/90 Leg Rest",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Lower Back Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair or Couch",
    "note": "Lying on the back with calves resting on a chair places the spine in a truly neutral, zero-gravity position.",
    "extended_info": "Lying flat on your back with your calves resting on a chair or couch, so your knees and hips form 90-degree angles. This places the spine in a truly neutral, zero-gravity position, instantly relieving lower back pain.",
    "video_url": "https://www.youtube.com/watch?v=t4Zz6-aG8Iw",
    "video_search_term": "",
    "symptoms": ["Back Pain", "Sciatica", "Leg Pain", "Fatigue", "Recovery Fatigue", "Muscle Weakness"],
    "contraindications": ["Acid Reflux"]
  },
  // 51
  {
    "exercise": "Supported Downward Dog (Hands on Wall/Chair)",
    "aka": "Adho Mukha Svanasana Variation",
    "profile": "Low Risk",
    "movement_type": "Gentle Decompression",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Wall or Chair",
    "note": "Lengthens the spine and hamstrings without the shoulder strain or blood pressure spikes of a full inversion.",
    "extended_info": "Placing your hands on a wall or the back of a sturdy chair, walk your feet back until your body forms an L-shape. This safely decompresses your spine and deeply stretches tight hamstrings without placing heavy weight on your shoulders or spiking your blood pressure.",
    "video_url": "https://www.youtube.com/watch?v=rto2xsfqWx8",
    "video_search_term": "",
    "symptoms": ["Back Pain", "Stress", "Fatigue", "Shoulder Pain", "Leg Cramps", "Joint Stiffness"],
    "contraindications": ["Vertigo", "Fainting / Passing Out", "Glaucoma"]
  },

  // --- DIGESTIVE & VAGAL TONE (Nervous System) ---
  // 52
  {
    "exercise": "Crocodile Breathing (Prone Belly Breathing)",
    "aka": "Makarasana",
    "profile": "Low Risk",
    "movement_type": "Core & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "Lying face down while breathing deeply provides tactile feedback to properly engage the diaphragm.",
    "extended_info": "Lying face down with your forehead resting on your stacked hands, focus on breathing so deeply that your belly pushes against the floor. The floor provides physical feedback, teaching you how to use your diaphragm properly instead of taking shallow chest breaths.",
    "video_url": "https://www.youtube.com/watch?v=hpPHP-y89Ok", 
    "video_search_term": "",
    "symptoms": ["Weak Core", "Stress", "Anxiety", "Insomnia", "Back Pain"],
    "contraindications": ["Pregnancy Discomfort", "Acid Reflux", "Recent Surgery / Injury"]
  },
  // 53
  {
    "exercise": "Voo Breathing (Vocal Toning)",
    "aka": "Bhramari Variation",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Vagal Tone Stimulation",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Using deep vocal vibrations (humming or chanting 'Voo') physically stimulates the vagus nerve to calm the gut-brain axis.",
    "extended_info": "Taking a deep breath and exhaling while making a deep, low 'Voo' sound from your belly. The physical vibration resonates through your chest and abdomen, stimulating the vagus nerve to instantly calm a highly anxious or panicked nervous system.",
    "video_url": "https://www.youtube.com/watch?v=0bBOgmc45Cs",
    "video_search_term": "",
    "symptoms": ["Irritable Bowel Syndrome", "Stress", "Anxiety", "Acid Reflux", "Nausea", "Heart Palpitations"],
    "contraindications": ["Shortness of Breath", "Chronic Cough", "Bronchitis"]
  },
  // 54
  {
    "exercise": "Gentle Seated Forward Fold",
    "aka": "Paschimottanasana",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Nervous System & Hamstrings",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "A highly restorative pose that stretches the entire posterior chain and signals the brain to cool down.",
    "extended_info": "Sitting on the floor with your legs extended, gently hinging at your hips to fold forward. It stretches the entire back of your body (the posterior chain) and physically signals the brain to 'cool down,' making it excellent for lowering blood pressure and preparing for sleep.",
    "video_url": "https://www.youtube.com/watch?v=T8sgVyF4Ux4",
    "video_search_term": "",
    "symptoms": ["Stress", "Anxiety", "High Blood Pressure", "Back Pain", "Insomnia"],
    "contraindications": ["Sciatica", "Recent Surgery / Injury"]
  },

  // --- CARDIOVASCULAR, COGNITIVE & CIRCADIAN ---
  // 55
  {
    "exercise": "Morning Sunlight Walk (10-15 mins)",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Circadian Rhythm",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Combines light movement with early photon exposure to reset the biological clock and boost serotonin.",
    "extended_info": "A brief walk outside within the first hour of waking up. Getting natural photons of sunlight directly into your eyes sets your circadian rhythm, signaling your brain to produce serotonin now, which it will convert into melatonin later for deep sleep.",
    "video_url": "https://www.youtube.com/watch?v=ZpbVGVl-5Co", 
    "video_search_term": "",
    "symptoms": ["Insomnia", "Depression", "Fatigue", "Low Energy", "Mood Swings", "Brain Fog", "Osteoporosis"],
    "contraindications": ["Heat Intolerance", "Fever", "Severe Allergies"]
  },
  // 56
  {
    "exercise": "Shadow Boxing (Seated or Standing)",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Cognitive Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate to High",
    "equipment": "None",
    "note": "Cross-body movements elevate heart rate while forcing the left and right brain hemispheres to communicate.",
    "extended_info": "Throwing light punches in the air while seated or standing. Crossing your arms over your body's centerline forces the left and right hemispheres of your brain to communicate, elevating your heart rate while sharpening cognitive focus and clearing brain fog. Tip: keep a wide, stable stance, avoid rapid torso twisting or snapping your elbows, and do it seated if you feel unsteady.",
    "video_url": "https://www.youtube.com/watch?v=SdjLqIKLaII",
    "video_search_term": "",
    "symptoms": ["Brain Fog", "Low Energy", "Overweight", "High Cholesterol", "Poor Concentration", "Memory Loss", "Cognitive Decline"],
    "contraindications": ["High Blood Pressure", "Fainting / Passing Out", "Joint Stiffness", "Shoulder Pain"]
  },
  // 57
  {
    "exercise": "Standing Side Bends",
    "aka": "Tiryaka Tadasana",
    "profile": "Low Risk",
    "movement_type": "Lateral Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Stretches the intercostal muscles between the ribs, opening up the ribcage for deeper, more efficient breathing.",
    "extended_info": "Standing tall and gently reaching one arm overhead while bending to the opposite side. This opens up the spaces between your ribs (intercostal muscles), allowing your lungs to expand fully and increasing your breathing capacity.",
    "video_url": "https://www.youtube.com/watch?v=J-66jqJcJ2g", 
    "video_search_term": "",
    "symptoms": ["Slouching", "Poor Posture", "Shortness of Breath", "Back Pain"],
    "contraindications": ["Vertigo", "Balance Issues", "Recent Surgery / Injury"]
  },
  // 58
  {
    "exercise": "Resistance Band Rows",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "Resistance Band",
    "note": "Strengthens the latissimus dorsi and rhomboids to combat the 'rounded shoulder' posture.",
    "extended_info": "Looping a resistance band around a sturdy object and pulling the handles toward your ribs, squeezing your shoulder blades together. This specifically strengthens the back muscles that combat the forward 'desk hunch,' pulling your posture back into alignment.",
    "video_url": "https://www.youtube.com/watch?v=LSkyinhmA8k",
    "video_search_term": "",
    "symptoms": ["Slouching", "Poor Posture", "Neck Pain", "Shoulder Pain", "Muscle Weakness", "Fatty Liver"],
    "contraindications": ["Frozen Shoulder", "Sprain", "Strain"]
  },

  // --- SHOULDER & CERVICAL REHAB ---
  // 59
  {
    "exercise": "Pendulum Swings",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Shoulder Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair or Table (for support)",
    "note": "Uses gravity to gently separate the joint surfaces and relieve pain in a stiff shoulder.",
    "extended_info": "Leaning over a table and letting one arm hang straight down, gently swinging it in small circles. Gravity pulls the arm down, creating a tiny amount of space in the shoulder joint to safely relieve the grinding pain of a stiff or frozen shoulder.",
    "video_url": "https://www.youtube.com/watch?v=wD3jQJ-dGnY",
    "video_search_term": "",
    "symptoms": ["Frozen Shoulder", "Shoulder Pain", "Joint Stiffness", "Recovery Fatigue"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 60
  {
    "exercise": "Scapular Wall Slides",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Postural Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Wall",
    "note": "Retrains the shoulder blades to move correctly, reducing neck strain and correcting the 'slouch'.",
    "extended_info": "Standing with your back flat against a wall, raising your arms to 90 degrees, and slowly sliding them up and down the wall. It forces your shoulder blades to glide correctly, reversing the rounded shoulders that cause upper back and neck pain.",
    "video_url": "https://www.youtube.com/watch?v=XwN3hXN4ZZE",
    "video_search_term": "",
    "symptoms": ["Poor Posture", "Slouching", "Shoulder Pain", "Neck Pain", "Muscle Weakness"],
    "contraindications": ["Frozen Shoulder", "Sprain"]
  },
    
  // 61
  {
    "exercise": "Slow Neck Circles & Isometrics",
    "aka": "Greeva Sanchalana",
    "profile": "Low Risk",
    "movement_type": "Cervical Mobility",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Restores range of motion to the cervical spine and relieves tension headaches.",
    "extended_info": "Slowly rolling the neck in gentle circles and gently pressing your head against your hand (isometrics). This safely restores range of motion to the cervical spine, strengthening the neck muscles while relieving the tension that causes stress headaches.",
    "video_url": "https://www.youtube.com/watch?v=0P0khjYKNlQ", 
    "video_search_term": "",
    "symptoms": ["Neck Pain", "Joint Stiffness", "Poor Posture", "Headache", "Migraine", "Jaw Pain"],
    "contraindications": ["Vertigo", "Fainting / Passing Out", "Numbness or Tingling"]
  },

  // --- LYMPHATIC, IMMUNE & CIRCULATION ---
  // 62
  {
    "exercise": "Lymphatic Dry Brushing (Limbs toward Heart)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Circulation & Immune Support",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Dry Brush or Towel",
    "note": "A physical therapy technique that stimulates the lymphatic system to clear metabolic waste and reduce fluid retention.",
    "extended_info": "Using a dry brush or towel to gently stroke the skin of your limbs upward toward your heart. This physical therapy technique manually stimulates your lymphatic system just beneath the skin, helping clear metabolic waste and significantly reducing fluid retention.",
    "video_url": "https://www.youtube.com/watch?v=PXW1kOXWrxg", 
    "video_search_term": "",
    "symptoms": ["Edema", "Swelling", "Poor Circulation", "Immune Weakness", "Frequent Infections", "Recovery Fatigue"],
    "contraindications": ["Eczema", "Psoriasis", "Skin Rash", "Skin Acne", "Bruising Easily"]
  },
  // 63
  {
    "exercise": "Ankle Alphabets",
    "aka": "Goolf Chakra Variation",
    "profile": "Cardiovascular;Age Specific",
    "movement_type": "Lower Leg Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Tracing the alphabet with your big toe flushes swelling out of the foot and strengthens the stabilizing ligaments.",
    "extended_info": "Sitting or lying down and 'writing' the alphabet in the air with your big toe. This forces your ankle through its complete, natural range of motion, which flushes stubborn swelling out of the foot and strengthens the tiny stabilizing ligaments.",
    "video_url": "https://www.youtube.com/watch?v=YTVZUMuEKPA",
    "video_search_term": "",
    "symptoms": ["Poor Circulation", "Swelling", "Edema", "Plantar Fasciitis", "Leg Cramps", "Joint Stiffness", "Foot Pain", "Toe Pain"],
    "contraindications": ["Sprain", "Strain", "Recent Surgery / Injury"]
  },

  // --- SLEEP ARCHITECTURE & OROPHARYNGEAL ---
  // 64
  {
    "exercise": "Myofascial Jaw Release (Masseter Massage)",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Tension Relief",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Releases the powerful jaw muscles that hold stress, reducing teeth grinding and tension headaches.",
    "extended_info": "Using your fingertips to gently massage the thick masseter muscles at the hinges of your jaw. We unknowingly clench these powerful muscles when stressed; releasing them reduces nighttime teeth grinding and relieves stubborn tension headaches.",
    "video_url": "",
    "video_search_term": "Masseter massage jaw release Bob and Brad",
    "symptoms": ["Jaw Pain", "Headache", "Migraine", "Stress", "Anxiety", "Dental Pain", "Insomnia"],
    "contraindications": ["Recent Surgery / Injury"]
  },
  // 65
  {
    "exercise": "Oropharyngeal (Throat & Tongue) Exercises",
    "aka": "Jihva Bandha (Tongue Lock)",
    "profile": "Cardiometabolic;Low Risk",
    "movement_type": "Sleep Apnea & Airway Support",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Clinically proven to tone the muscles of the airway, significantly reducing snoring and mild sleep apnea.",
    "extended_info": "Performing specific movements with your tongue and throat, like pressing the tongue flat to the roof of your mouth. These exercises act like weightlifting for your airway, physically toning the tissues to prevent them from collapsing at night, which significantly reduces snoring.",
    "video_url": "https://www.youtube.com/watch?v=j1rTo9ml6tw", 
    "video_search_term": "",
    "symptoms": ["Snoring", "Fatigue", "Insomnia", "Low Energy", "Brain Fog", "Overweight"],
    "contraindications": ["Cold", "Fever", "Bronchitis"]
  },
  // 66
  {
    "exercise": "Progressive Muscle Relaxation (PMR)",
    "aka": "Shavasana Variation",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Deep Rest",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A systematic tensing and releasing of muscle groups that overrides the physical symptoms of anxiety.",
    "extended_info": "Lying still and intentionally squeezing, then completely relaxing, one muscle group at a time from your toes to your head. This technique physically exhausts the muscles, forcing the body to override the physiological symptoms of anxiety and prepare for deep sleep.",
    "video_url": "https://www.youtube.com/watch?v=e353-KuHhKc",
    "video_search_term": "",
    "symptoms": ["Insomnia", "Restlessness", "Stress", "Anxiety", "Muscle Weakness", "Recovery Fatigue", "Heart Palpitations"],
    "contraindications": ["High Blood Pressure"]
  },

  // --- METABOLIC CARDIO & JOINT-SAFE STRENGTH ---
  // 67
  {
    "exercise": "Seated Marching",
    "aka": "",
    "profile": "Cardiometabolic;Age Specific",
    "movement_type": "Senior / Accessible Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Chair",
    "note": "Elevates heart rate and improves hip flexor strength without carrying body weight or risking a fall.",
    "extended_info": "Sitting tall in a chair and marching your knees up and down. This elevates your heart rate for a solid cardiovascular workout and builds hip strength, all while completely removing your body weight from the equation and eliminating any risk of a fall.",
    "video_url": "https://www.youtube.com/watch?v=nj_vpVTii28",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Obesity", "Poor Circulation", "Diabetes", "Osteoporosis", "Knee Pain"],
    "contraindications": ["Chest Pain", "Shortness of Breath", "Fainting / Passing Out"]
  },
  // 68
  {
    "exercise": "Low-Impact Step Jacks",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Metabolic Cardio",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate",
    "equipment": "None",
    "note": "Provides the cardiovascular and metabolic benefits of a jumping jack without the jarring impact on joints.",
    "extended_info": "Tapping one foot out to the side while raising your arms, alternating sides instead of jumping. It provides the exact same cardiovascular and metabolic benefits of a traditional jumping jack without the jarring, painful impact on your knees and ankles.",
    "video_url": "",
    "video_search_term": "Low impact step jacks cardio Bob and Brad",
    "symptoms": ["Obesity", "Overweight", "High Cholesterol", "Low Energy", "Depression", "Diabetes", "PCOS", "Fatty Liver"],
    "contraindications": ["Knee Pain", "Plantar Fasciitis", "Arthritis", "Chest Pain"]
  },
  // 69
  {
    "exercise": "Static Lunge (Split Squat Hold)",
    "aka": "Ashta Chandrasana Variation",
    "profile": "Metabolic;Age Specific",
    "movement_type": "Isometric Leg Strength",
    "gender": "All",
    "age": "All",
    "intensity": "Moderate to High",
    "equipment": "Chair/Wall (for balance)",
    "note": "Builds dense muscle tissue in the legs and glutes to improve insulin sensitivity and stabilize the knee.",
    "extended_info": "Standing in a staggered stance and lowering your hips, holding the position or pulsing slightly. This isometric hold builds dense muscle tissue in the thighs and glutes, which acts as a massive sink to absorb blood sugar and improve insulin sensitivity. Tip: hold onto a sturdy chair or wall for support, keep the drop shallow, and swap for sit-to-stands if you have knee pain.",
    "video_url": "https://www.youtube.com/watch?v=OrMzeb1IGXw",
    "video_search_term": "",
    "symptoms": ["Muscle Weakness", "Balance Issues", "Osteoporosis", "Overweight", "Low Energy"],
    "contraindications": ["Knee Pain", "Hip Pain", "Arthritis", "Recent Surgery / Injury"]
  },

  // --- PELVIC FLOOR & DIGESTIVE ---
  // 70
  {
    "exercise": "Happy Baby Pose",
    "aka": "Ananda Balasana",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Pelvic Floor Relaxation",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "Stretches the inner groins and actively relaxes a hypertonic (over-tight) pelvic floor and lower back.",
    "extended_info": "Lying on your back, bringing your knees toward your armpits, and gently holding your feet. This position provides a deep, passive stretch to the inner groins and naturally cues a hypertonic (over-tight) pelvic floor to completely relax, providing immense lower back relief.",
    "video_url": "https://www.youtube.com/watch?v=DsuQQMzFU-4",
    "video_search_term": "",
    "symptoms": ["Constipation", "Back Pain", "Irritable Bowel Syndrome", "Sciatica", "Stress", "Pregnancy Discomfort"],
    "contraindications": ["Recent Surgery / Injury", "Knee Pain"]
  },
  // 71
  {
    "exercise": "Diaphragmatic Belly Massage",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Using the hands to gently massage the abdomen in a clockwise direction to encourage bowel motility.",
    "extended_info": "Using your hands to gently massage the abdomen in a clockwise direction. Following the natural path of your colon, this physical stimulation encourages bowel motility and helps relieve painful gas, bloating, and constipation.",
    "video_url": "https://www.youtube.com/watch?v=TsGgGJAhY9Y",
    "video_search_term": "",
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Indigestion", "Gut Health"],
    "contraindications": ["Pregnancy Discomfort", "Postpartum Recovery", "Ulcer", "Hernia"]
  },

  // --- HORMONAL & NERVOUS SYSTEM ---
  // 72
  {
    "exercise": "Legs on a Chair (Constructive Rest)",
    "aka": "",
    "profile": "Cardiometabolic;Female Specific;Low Risk",
    "movement_type": "Nervous System Reset",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "Offloads the psoas muscle entirely, instantly signaling safety to the nervous system to lower cortisol.",
    "extended_info": "Lying on your back with your calves resting on the seat of a chair. This specific 90/90 angle completely offloads the psoas muscle (a deep hip flexor that holds stress), instantly signaling physical safety to your nervous system and lowering cortisol.",
    "video_url": "",
    "video_search_term": "Constructive rest position psoas release Bob and Brad",
    "symptoms": ["Burnout", "Stress", "Fatigue", "Back Pain", "PCOS", "Menstrual Pain", "Hot Flashes"],
    "contraindications": ["Acid Reflux"]
  },
  // 73
  {
    "exercise": "Lion's Breath",
    "aka": "Simhasana",
    "profile": "Low Risk",
    "movement_type": "Tension & Emotional Release",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A forceful exhalation that relieves tension in the chest and face while acting as a healthy emotional release valve.",
    "extended_info": "Inhaling deeply and exhaling forcefully through the mouth while sticking the tongue out and opening the eyes wide. It looks silly, but it is a powerful physical release valve that relieves intense facial and chest tension associated with chronic stress and anxiety.",
    "video_url": "",
    "video_search_term": "Lion's breath Simhasana yoga",
    "symptoms": ["Stress", "Anxiety", "Irritability", "Mood Swings", "Jaw Pain", "Asthma"],
    "contraindications": ["Chronic Cough", "Bronchitis", "Cold"]
  },

  // --- ENDOCRINE & HORMONAL ---
  // 74
  {
    "exercise": "Supported Bridge Pose (with Block)",
    "aka": "Setu Bandhasana Variation",
    "profile": "Female Specific;Low Risk",
    "movement_type": "Endocrine & Restorative",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Yoga Block or Thick Book",
    "note": "A gentle inversion that stimulates blood flow to the thyroid gland and rests the heart.",
    "extended_info": "Lying on your back with your hips elevated and resting passively on a yoga block or thick book. This gentle inversion stimulates blood flow to the thyroid gland in your neck while giving your heart a much-needed rest from pumping against gravity.",
    "video_url": "https://www.youtube.com/watch?v=2GkoI6VOxZM",
    "video_search_term": "",
    "symptoms": ["Thyroid Disorder", "Menopause Symptoms", "Fatigue", "Stress", "Back Pain", "Burnout"],
    "contraindications": ["Neck Pain", "Recent Surgery / Injury", "Glaucoma"]
  },

  // --- RESPIRATORY, IMMUNE & ALLERGY ---
  // 75
  {
    "exercise": "Bhramari Pranayama",
    "aka": "Humming Bee Breath",
    "profile": "Cardiovascular;Low Risk",
    "movement_type": "Sinus & Nervous System",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "The humming vibration acts as a sonic cleanser for the sinuses and instantly soothes the vagus nerve.",
    "extended_info": "Closing your ears and eyes while humming loudly on the exhale. The physical vibration resonates through the facial bones, acting as a sonic cleanser for the sinuses, while the sound instantly soothes the vagus nerve to calm the mind.",
    "video_url": "https://www.youtube.com/watch?v=hR2ewXJIZSo", 
    "video_search_term": "",
    "symptoms": ["Sinus Congestion", "Allergies", "Stress", "Anxiety", "High Blood Pressure", "Insomnia", "Brain Fog"],
    "contraindications": ["Ringing in Ears", "Cold"]
  },
  // 76
  {
    "exercise": "Gentle Heel Drops",
    "aka": "",
    "profile": "Age Specific;Low Risk",
    "movement_type": "Bone Density & Lymphatic Flush",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Lifting the heels and dropping them to the floor creates a micro-impact that builds bone density and pumps lymphatic fluid.",
    "extended_info": "Lifting your heels slightly and letting them drop back to the floor with a gentle thud. This creates a safe micro-impact that signals your body to build denser bones, while the pumping action flushes stagnant lymphatic fluid out of the legs.",
    "video_url": "https://www.youtube.com/watch?v=o4J7V_qRuPI",
    "video_search_term": "",
    "symptoms": ["Osteoporosis", "Immune Weakness", "Frequent Infections", "Low Energy", "Cold Intolerance", "Edema"],
    "contraindications": ["Knee Pain", "Plantar Fasciitis", "Sprain", "Strain", "Vertigo"]
  },

  // --- METABOLIC & DIGESTIVE ---
  // 77
  {
    "exercise": "10-Minute Post-Meal Stroll",
    "aka": "",
    "profile": "Cardiometabolic;Metabolic",
    "movement_type": "Metabolic & Digestion",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "A slow, relaxed walk immediately after eating. Uses glucose in the bloodstream, blunting insulin spikes and aiding digestion.",
    "extended_info": "A slow, relaxed walk taken immediately after finishing a meal. Contracting your leg muscles immediately draws the glucose from your food out of your bloodstream and into your muscles, severely blunting the insulin spike that causes weight gain and fatigue.",
    "video_url": "https://www.youtube.com/watch?v=ykYAgrJ__-o",
    "video_search_term": "",
    "symptoms": ["Diabetes", "Sugar Cravings", "Indigestion", "Acid Reflux", "Weight Loss", "Obesity"],
    "contraindications": ["Plantar Fasciitis", "Fatigue"]
  },
  // 78
  {
    "exercise": "Sufi Grinds",
    "aka": "Seated Torso Circles",
    "profile": "Low Risk",
    "movement_type": "Core & Gut Health",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Rotating the torso in wide circles massages the internal organs and loosens up a stiff lower back.",
    "extended_info": "Sitting cross-legged and rotating your torso in wide, churning circles. This rhythmically massages the internal digestive organs and physically loosens up the tight fascia of the lower back and hips.",
    "video_url": "https://www.youtube.com/watch?v=9vecqcKGucU",
    "video_search_term": "",
    "symptoms": ["Constipation", "Bloating", "Irritable Bowel Syndrome", "Joint Stiffness", "Back Pain", "Loss of Appetite"],
    "contraindications": ["Sciatica", "Recent Surgery / Injury"]
  },

  // --- NEURO-VISUAL & VESTIBULAR ---
  // 79
  {
    "exercise": "Ocular Tracking & Convergence Drills",
    "aka": "",
    "profile": "Low Risk",
    "movement_type": "Neuro-Visual Rehab",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "A Pen or Pencil",
    "note": "Trains the eyes to focus near and far, reducing digital eye strain and assisting vestibular (balance) habituation.",
    "extended_info": "Holding a pen in front of your face and slowly moving it closer to your nose, then tracking it side to side. It trains the eye muscles to focus near and far, reducing the blurry vision and headaches associated with chronic screen staring.",
    "video_url": "https://www.youtube.com/watch?v=Xpy1Ge847eI",
    "video_search_term": "",
    "symptoms": ["Eye Strain", "Blurry Vision", "Brain Fog", "Vertigo", "Poor Concentration", "Balance Issues"],
    "contraindications": ["Migraine", "Headache"]
  },

  // --- POSTURE & SPINAL MOBILITY ---
  // 80
  {
    "exercise": "Sphinx Pose",
    "aka": "Salamba Bhujangasana",
    "profile": "Low Risk",
    "movement_type": "Postural & Respiratory",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Mat",
    "note": "A supported backbend that counteracts the 'desk hunch', opening the chest for deeper lung expansion.",
    "extended_info": "Lying on your stomach and propping your upper body up on your forearms. This is a highly supported backbend that counteracts the 'desk hunch,' passively opening the chest to allow for much deeper, more efficient lung expansion.",
    "video_url": "https://www.youtube.com/watch?v=1Nmazl2nGe8",
    "video_search_term": "",
    "symptoms": ["Slouching", "Poor Posture", "Asthma", "Shortness of Breath", "Low Energy", "Depression"],
    "contraindications": ["Back Pain", "Pregnancy Discomfort", "Recent Surgery / Injury"]
  },
  // 81
  {
    "exercise": "Standing Qigong Torso Twist",
    "aka": "Knocking on the Door of Life",
    "profile": "Low Risk",
    "movement_type": "Spinal Mobility & Energy",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "None",
    "note": "Allowing the arms to gently tap the lower back and abdomen while twisting stimulates the kidneys and wakes up the spine.",
    "extended_info": "Standing and loosely twisting your torso side to side, letting your relaxed arms naturally swing and gently tap your lower back and abdomen. This wakes up the spine, stimulates the kidneys, and boosts sluggish energy levels.",
    "video_url": "https://www.youtube.com/watch?v=8wddPSIEpvE",
    "video_search_term": "",
    "symptoms": ["Joint Stiffness", "Low Energy", "Constipation", "Stress", "Fatigue", "Poor Circulation"],
    "contraindications": ["Sciatica", "Vertigo", "Balance Issues"]
  },

  // --- FULL BODY INTEGRATION & WARM-UP ---
  // 82
  {
    "exercise": "Dynamic Leg Swings (Forward & Lateral)",
    "aka": "",
    "profile": "Age Specific;Low Risk",
    "movement_type": "Hip Mobility & Circulation",
    "gender": "All",
    "age": "All",
    "intensity": "Low to Moderate",
    "equipment": "Wall or Chair (for balance)",
    "note": "Actively lubricates the hip joint capsule and pumps blood into the legs, perfect for waking up or pre-workout.",
    "extended_info": "Holding a wall for balance and swinging one leg forward and back, then side to side. It actively lubricates the hip joint capsule with synovial fluid and aggressively pumps blood into the legs, making it the perfect movement to wake up a stiff body.",
    "video_url": "https://www.youtube.com/watch?v=3l31E2cMGMk",
    "video_search_term": "",
    "symptoms": ["Hip Pain", "Leg Pain", "Cold Intolerance", "Poor Circulation", "Recovery Fatigue", "Muscle Weakness"],
    "contraindications": ["Balance Issues", "Sprain", "Strain", "Sciatica"]
  },
  // 83
  {
    "exercise": "Modified Chair Sun Salutation",
    "aka": "Chair Surya Namaskar",
    "profile": "Cardiometabolic;Age Specific",
    "movement_type": "Full Body Awakening",
    "gender": "All",
    "age": "All",
    "intensity": "Low",
    "equipment": "Chair",
    "note": "A highly accessible version of the classic yoga flow that links breath with movement to oxygenate the entire body.",
    "extended_info": "A highly accessible version of the classic yoga flow performed entirely while sitting in a chair. It links deep breathing with expansive arm and torso movements to oxygenate the entire body without requiring you to get down on the floor.",
    "video_url": "https://www.youtube.com/watch?v=Z9MYzZRs_38",
    "video_search_term": "",
    "symptoms": ["Joint Stiffness", "Depression", "Low Energy", "Overweight", "Poor Circulation", "Muscle Weakness", "Burnout"],
    "contraindications": ["Fainting / Passing Out", "Vertigo", "High Blood Pressure"]
  }
];