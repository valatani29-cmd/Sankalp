import type { PaperType } from '../types/upsc';

export interface SeedQuestionItem {
  questionId: string;
  paper: PaperType;
  subject: string;
  topicTag: string;
  fingerprint: string;
  difficultyStage: number;
  questionType: string;
  stemEn: string;
  stemHi: string;
  passageEn?: string;
  passageHi?: string;
  optionsEn: [string, string, string, string];
  optionsHi: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationEn: string;
  explanationHi: string;
  sourceCitation: string;
}

export const INITIAL_VERIFIED_QUESTIONS: SeedQuestionItem[] = [
  // ================= GS PAPER I (Polity) =================
  {
    questionId: 'gs_pol_001',
    paper: 'GS',
    subject: 'Polity',
    topicTag: 'Money Bill Article 110',
    fingerprint: 'polity-money-bill-art110-speaker-certification',
    difficultyStage: 1,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements regarding a Money Bill under the Constitution of India:\n1. A Money Bill can be introduced only in the Lok Sabha with the prior recommendation of the President.\n2. The Rajya Sabha can amend a Money Bill only with respect to taxation rates.\n3. The Speaker’s decision on whether a Bill is a Money Bill is final.\nHow many of the above statements are correct?',
    stemHi:
      'भारत के संविधान के अंतर्गत धन विधेयक (Money Bill) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. धन विधेयक केवल लोक सभा में राष्ट्रपति की पूर्व सिफारिश से ही पुरःस्थापित किया जा सकता है।\n2. राज्य सभा केवल कर की दरों के संबंध में ही धन विधेयक में संशोधन कर सकती है।\n3. कोई विधेयक धन विधेयक है या नहीं, इस पर अध्यक्ष (स्पीकर) का विनिश्चय अंतिम होता है।\nउपर्युक्त में से कितने कथन सही हैं?',
    optionsEn: ['Only one', 'Only two', 'All three', 'None'],
    optionsHi: ['केवल एक', 'केवल दो', 'सभी तीन', 'कोई नहीं'],
    correctIndex: 1,
    explanationEn:
      'Statements 1 and 3 are correct under Articles 109 and 110 of the Constitution. Statement 2 is incorrect because the Rajya Sabha cannot amend or reject a Money Bill; it can only make recommendations within 14 days, which the Lok Sabha may accept or reject.',
    explanationHi:
      'संविधान के अनुच्छेद 109 और 110 के तहत कथन 1 और 3 सही हैं। कथन 2 गलत है क्योंकि राज्य सभा धन विधेयक में संशोधन या अस्वीकृति नहीं कर सकती; वह केवल 14 दिनों के भीतर सिफारिशें दे सकती है।',
    sourceCitation: 'Constitution of India — Articles 109 & 110',
  },
  {
    questionId: 'gs_pol_002',
    paper: 'GS',
    subject: 'Polity',
    topicTag: 'Writ Jurisdiction Article 32 vs 226',
    fingerprint: 'polity-writs-art32-art226-mandamus-quo-warranto',
    difficultyStage: 2,
    questionType: 'Conceptual',
    stemEn:
      'Which of the following writs can be sought by any interested person and not necessarily by the aggrieved person alone?',
    stemHi:
      'निम्नलिखित में से कौन-सी रिट किसी भी हितबद्ध व्यक्ति द्वारा मांगी जा सकती है, और आवश्यक नहीं कि केवल पीड़ित व्यक्ति द्वारा ही मांगी जाए?',
    optionsEn: ['Mandamus', 'Quo-Warranto', 'Certiorari', 'Prohibition'],
    optionsHi: ['परमादेश (Mandamus)', 'अधिकार-पृच्छा (Quo-Warranto)', 'उत्प्रेषण (Certiorari)', 'प्रतिषेध (Prohibition)'],
    correctIndex: 1,
    explanationEn:
      'Quo-Warranto enquiries into the legality of a person’s claim to a public office and can be sought by any interested citizen, unlike Mandamus, Certiorari, or Prohibition which generally require locus standi of an aggrieved party (outside PILs).',
    explanationHi:
      'अधिकार-पृच्छा (Quo-Warranto) सार्वजनिक पद पर किसी व्यक्ति के दावे की वैधता की जांच करती है और इसे कोई भी इच्छुक व्यक्ति दायर कर सकता है।',
    sourceCitation: 'M. Laxmikanth / Constitution of India Art. 32 & 226',
  },
  {
    questionId: 'gs_pol_003',
    paper: 'GS',
    subject: 'Polity',
    topicTag: 'Anti-Defection Tenth Schedule',
    fingerprint: 'polity-tenth-schedule-kihoto-hollohan-merger',
    difficultyStage: 3,
    questionType: 'Statement-based',
    stemEn:
      'With reference to the Tenth Schedule of the Constitution of India, consider the following statements:\n1. The Constitution specifies a mandatory 90-day time limit within which the Presiding Officer must decide a disqualification petition.\n2. An independent member becomes disqualified if they join any political party after election.\nWhich of the statements given above is/are correct?',
    stemHi:
      'भारत के संविधान की दसवीं अनुसूची के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. संविधान में एक अनिवार्य 90-दिवसीय समय-सीमा निर्धारित है जिसके भीतर पीठासीन अधिकारी को निरहर्ता याचिका पर निर्णय लेना होता है।\n2. कोई स्वतंत्र (निर्दलीय) सदस्य निर्वाचन के पश्चात किसी राजनीतिक दल में शामिल होने पर निरर्हित हो जाता है।\nउपर्युक्त में से कौन-सा/से कथन सही है/हैं?',
    optionsEn: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    optionsHi: ['केवल 1', 'केवल 2', '1 और 2 दोनों', 'न तो 1, न ही 2'],
    correctIndex: 1,
    explanationEn:
      'Statement 1 is incorrect: the Tenth Schedule does not prescribe a specific constitutional timeframe for the Presiding Officer (though courts have recommended reasonable time, typically three months). Statement 2 is correct under Paragraph 2(2) of the Tenth Schedule.',
    explanationHi:
      'कथन 1 गलत है क्योंकि दसवीं अनुसूची में पीठासीन अधिकारी के निर्णय के लिए कोई निश्चित संवैधानिक समय-सीमा निर्धारित नहीं है। कथन 2 सही है।',
    sourceCitation: 'Constitution of India — Tenth Schedule; Keisham Meghachandra Singh Case',
  },
  {
    questionId: 'gs_pol_004',
    paper: 'GS',
    subject: 'Polity',
    topicTag: 'Finance Commission Article 280',
    fingerprint: 'polity-finance-commission-art280-recommendations',
    difficultyStage: 4,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements regarding the Finance Commission of India:\n1. Its recommendations are strictly binding on the Union Government.\n2. Under the 73rd and 74th Constitutional Amendments, it recommends measures needed to augment the Consolidated Fund of a State to supplement Panchayat and Municipality resources.\n3. The qualifications of its members are determined by the Parliament by law.\nHow many of the above statements are correct?',
    stemHi:
      'भारत के वित्त आयोग के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. इसकी सिफारिशें केंद्र सरकार पर पूर्णतः बाध्यकारी होती हैं।\n2. 73वें और 74वें संविधान संशोधनों के अंतर्गत यह पंचायतों और नगरपालिकाओं के संसाधनों की पूर्ति हेतु राज्य की संचित निधि के संवर्धन के उपाय सुझाता है।\n3. इसके सदस्यों की अर्हताएं संसद द्वारा विधि द्वारा निर्धारित की जाती हैं।\nउपर्युक्त में से कितने कथन सही हैं?',
    optionsEn: ['Only one', 'Only two', 'All three', 'None'],
    optionsHi: ['केवल एक', 'केवल दो', 'सभी तीन', 'कोई नहीं'],
    correctIndex: 1,
    explanationEn:
      'Statement 1 is incorrect because Finance Commission recommendations are advisory in nature. Statements 2 and 3 are correct under Article 280(3)(bb)/(c) and Article 280(2).',
    explanationHi:
      'कथन 1 गलत है क्योंकि वित्त आयोग की सिफारिशें सलाहकारी प्रकृति की होती हैं। कथन 2 और 3 अनुच्छेद 280 के अंतर्गत सही हैं।',
    sourceCitation: 'Constitution of India — Article 280 & Finance Commission Act 1951',
  },
  {
    questionId: 'gs_pol_005',
    paper: 'GS',
    subject: 'Polity',
    topicTag: 'Constitutional Morality & Basic Structure',
    fingerprint: 'polity-basic-structure-kesavananda-minerva-mills',
    difficultyStage: 5,
    questionType: 'Conceptual',
    stemEn:
      'In which landmark judgment did the Supreme Court hold that "harmony and balance between Fundamental Rights and Directive Principles is an essential feature of the Basic Structure of the Constitution"?',
    stemHi:
      'किस ऐतिहासिक निर्णय में सर्वोच्च न्यायालय ने यह निर्धारित किया कि "मौलिक अधिकारों और नीति निदेशक तत्वों के बीच सामंजस्य और संतुलन संविधान के मूल ढांचे की एक अनिवार्य विशेषता है"?',
    optionsEn: [
      'Golaknath v. State of Punjab (1967)',
      'Minerva Mills v. Union of India (1980)',
      'S.R. Bommai v. Union of India (1994)',
      'I.R. Coelho v. State of Tamil Nadu (2007)',
    ],
    optionsHi: [
      'गोलकनाथ बनाम पंजाब राज्य (1967)',
      'मिनर्वा मिल्स बनाम भारत संघ (1980)',
      'एस.आर. बोम्मई बनाम भारत संघ (1994)',
      'आई.आर. कोएल्हो बनाम तमिलनाडु राज्य (2007)',
    ],
    correctIndex: 1,
    explanationEn:
      'In Minerva Mills (1980), the Supreme Court struck down clauses of the 42nd Amendment and held that the Indian Constitution is founded on the bedrock of the balance between Part III and Part IV.',
    explanationHi:
      'मिनर्वा मिल्स (1980) मामले में सर्वोच्च न्यायालय ने कहा कि भारतीय संविधान भाग III (मौलिक अधिकार) और भाग IV (नीति निदेशक तत्व) के संतुलन की आधारशिला पर टिका है।',
    sourceCitation: 'Supreme Court of India — Minerva Mills Ltd. v. Union of India (1980)',
  },

  // ================= GS PAPER I (History) =================
  {
    questionId: 'gs_his_001',
    paper: 'GS',
    subject: 'History',
    topicTag: 'Indus Valley Town Planning',
    fingerprint: 'history-ivc-dholavira-water-conservation',
    difficultyStage: 1,
    questionType: 'Conceptual',
    stemEn:
      'Which Harappan site is renowned for its sophisticated rock-cut water reservoirs, three-tier urban division (Citadel, Middle Town, Lower Town), and a large ten-sign inscription?',
    stemHi:
      'कौन-सा हड़प्पा स्थल अपने परिष्कृत शैल-कृत जल जलाशयों, त्रि-स्तरीय नगर विभाजन (दुर्ग, मध्य नगर, निचला नगर) और दस-चिह्नों वाले बड़े अभिलेख के लिए प्रसिद्ध है?',
    optionsEn: ['Kalibangan', 'Dholavira', 'Lothal', 'Rakhigarhi'],
    optionsHi: ['कालीबंगा', 'धोलावीरा', 'लोथल', 'राखीगढ़ी'],
    correctIndex: 1,
    explanationEn:
      'Dholavira in Gujarat (a UNESCO World Heritage Site) features a unique three-part city layout and extensive stone-lined reservoirs. Lothal is known for its dockyard; Kalibangan for ploughed fields.',
    explanationHi:
      'गुजरात में स्थित धोलावीरा (यूनेस्को विश्व धरोहर स्थल) अपनी त्रि-स्तरीय नगर योजना और पत्थर-निर्मित जल संचयन जलाशयों के लिए प्रसिद्ध है।',
    sourceCitation: 'NCERT Class XII — Themes in Indian History Part I & ASI',
  },
  {
    questionId: 'gs_his_002',
    paper: 'GS',
    subject: 'History',
    topicTag: 'Gupta & Post-Gupta Administration',
    fingerprint: 'history-gupta-vishaya-bhukti-administrative-units',
    difficultyStage: 2,
    questionType: 'Chronology & Matching',
    stemEn:
      'In the administrative hierarchy of the Gupta Empire, arrange the following territorial units from the largest to the smallest:\n1. Vishaya\n2. Bhukti\n3. Grama\n4. Vithi\nSelect the correct order using the code below:',
    stemHi:
      'गुप्त साम्राज्य के प्रशासनिक पदानुक्रम में निम्नलिखित क्षेत्रीय इकाइयों को सबसे बड़ी से सबसे छोटी के क्रम में व्यवस्थित कीजिए:\n1. विषय\n2. भुक्ति\n3. ग्राम\n4. वीथि\nनीचे दिए गए कूट का प्रयोग कर सही क्रम चुनिए:',
    optionsEn: ['2 – 1 – 4 – 3', '1 – 2 – 4 – 3', '2 – 4 – 1 – 3', '1 – 4 – 2 – 3'],
    optionsHi: ['2 – 1 – 4 – 3', '1 – 2 – 4 – 3', '2 – 4 – 1 – 3', '1 – 4 – 2 – 3'],
    correctIndex: 0,
    explanationEn:
      'The Gupta empire was divided into provinces called Bhuktis (under Uparikas), subdivided into districts called Vishayas (under Vishayapatis), further divided into Vithis, and finally villages (Gramas).',
    explanationHi:
      'गुप्त साम्राज्य भुक्ति (प्रांत) में विभाजित था, भुक्ति विषय (जिला) में, विषय वीथि में और वीथि ग्राम (गांव) में विभाजित था।',
    sourceCitation: 'RS Sharma — India’s Ancient Past / NCERT',
  },
  {
    questionId: 'gs_his_003',
    paper: 'GS',
    subject: 'History',
    topicTag: 'Swadeshi Movement & Surat Split',
    fingerprint: 'history-modern-surat-split-1907-calcutta-1906',
    difficultyStage: 3,
    questionType: 'Statement-based',
    stemEn:
      'With reference to the Indian Freedom Struggle between 1905 and 1908, consider the following statements:\n1. The National Council of Education was established in 1906 to organize a system of education on national lines.\n2. At the Calcutta Session of 1906, the Indian National Congress officially adopted "Swaraj" as its goal under the presidentship of Dadabhai Naoroji.\n3. Rash Behari Ghosh presided over the Surat Session of 1907.\nHow many of the above statements are correct?',
    stemHi:
      '1905 से 1908 के बीच भारतीय स्वतंत्रता संग्राम के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. राष्ट्रीय तर्ज पर शिक्षा व्यवस्था संगठित करने के लिए 1906 में राष्ट्रीय शिक्षा परिषद की स्थापना की गई थी।\n2. 1906 के कलकत्ता अधिवेशन में दादाभाई नौरोजी की अध्यक्षता में भारतीय राष्ट्रीय कांग्रेस ने आधिकारिक तौर पर "स्वराज" को अपना लक्ष्य घोषित किया।\n3. 1907 के सूरत अधिवेशन की अध्यक्षता रासबिहारी घोष ने की थी।\nउपर्युक्त में से कितने कथन सही हैं?',
    optionsEn: ['Only one', 'Only two', 'All three', 'None'],
    optionsHi: ['केवल एक', 'केवल दो', 'सभी तीन', 'कोई नहीं'],
    correctIndex: 2,
    explanationEn:
      'All three statements are historically accurate. The National Council of Education (Aug 1906), Dadabhai Naoroji’s 1906 Calcutta Swaraj resolution, and Rash Behari Ghosh’s presidency during the 1907 Surat Split are key milestones of the Swadeshi phase.',
    explanationHi:
      'उपर्युक्त सभी तीन कथन ऐतिहासिक रूप से सही हैं।',
    sourceCitation: 'Bipan Chandra — India’s Struggle for Independence',
  },
  {
    questionId: 'gs_his_004',
    paper: 'GS',
    subject: 'History',
    topicTag: 'Bhakti Saints & Texts',
    fingerprint: 'history-medieval-bhakti-sankardev-ekasarana',
    difficultyStage: 4,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements about Srimanta Sankardev:\n1. He propagated Ekasarana Nama Dharma in Assam.\n2. His major poetic compositions are compiled in Kirtan Ghosha.\n3. He established institutional centres called Satras and community prayer halls called Namghars.\nHow many of the above statements are correct?',
    stemHi:
      'श्रीमंत शंकरदेव के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. उन्होंने असम में एकशरण नाम धर्म का प्रचार किया।\n2. उनकी प्रमुख काव्य रचनाएं कीर्तन घोषा में संकलित हैं।\n3. उन्होंने सत्र नामक संस्थागत केंद्रों और नामघर नामक सामुदायिक प्रार्थना भवनों की स्थापना की।\nउपर्युक्त में से कितने कथन सही हैं?',
    optionsEn: ['Only one', 'Only two', 'All three', 'None'],
    optionsHi: ['केवल एक', 'केवल दो', 'सभी तीन', 'कोई नहीं'],
    correctIndex: 2,
    explanationEn:
      'All three statements are correct. Srimanta Sankardev (15th–16th century) pioneered the Neo-Vaishnavite movement in Assam through Ekasarana Dharma, Kirtan Ghosha, Ankia Naat, Satras, and Namghars.',
    explanationHi:
      'सभी तीन कथन सही हैं। श्रीमंत शंकरदेव ने असम में नव-वैष्णव भक्ति आंदोलन, एकशरण धर्म, कीर्तन घोषा, सत्र और नामघर परंपरा की शुरुआत की।',
    sourceCitation: 'NCERT Class VII & XII Bhakti-Sufi Traditions; CCRT',
  },

  // ================= GS PAPER I (Geography) =================
  {
    questionId: 'gs_geo_001',
    paper: 'GS',
    subject: 'Geography',
    topicTag: 'Indian Monsoon & El Nino / IOD',
    fingerprint: 'geography-indian-monsoon-positive-iod-impact',
    difficultyStage: 2,
    questionType: 'Conceptual',
    stemEn:
      'Consider the following statements regarding the Indian Ocean Dipole (IOD):\n1. A positive IOD is characterized by warmer sea surface temperatures in the western Indian Ocean relative to the eastern Indian Ocean.\n2. A positive IOD tends to offset the adverse impact of El Nino on the Indian southwest monsoon.\nWhich of the statements given above is/are correct?',
    stemHi:
      'हिंद महासागर द्विध्रुव (IOD) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. धनात्मक IOD की विशेषता पूर्वी हिंद महासागर की तुलना में पश्चिमी हिंद महासागर में समुद्री सतह का अधिक गर्म तापमान है।\n2. धनात्मक IOD भारतीय दक्षिण-पश्चिम मानसून पर अल नीनो के प्रतिकूल प्रभाव को कम करने की प्रवृत्ति रखता है।\nउपर्युक्त में से कौन-सा/से कथन सही है/हैं?',
    optionsEn: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    optionsHi: ['केवल 1', 'केवल 2', '1 और 2 दोनों', 'न तो 1, न ही 2'],
    correctIndex: 2,
    explanationEn:
      'Both statements are correct. During a positive IOD, the western Indian Ocean warms up more than the east, creating favorable cross-equatorial moisture transport toward the Indian subcontinent that can buffer El Nino suppression.',
    explanationHi:
      'दोनों कथन सही हैं। धनात्मक IOD के दौरान पश्चिमी हिंद महासागर पूर्वी भाग की तुलना में अधिक गर्म रहता है, जो भारतीय मानसून को बल देता है।',
    sourceCitation: 'NCERT Class XI Fundamentals of Physical Geography & IMD',
  },
  {
    questionId: 'gs_geo_002',
    paper: 'GS',
    subject: 'Geography',
    topicTag: 'Peninsular River Systems',
    fingerprint: 'geography-godavari-tributaries-manjira-indravati',
    difficultyStage: 3,
    questionType: 'Matching',
    stemEn:
      'Consider the following rivers:\n1. Manjira\n2. Indravati\n3. Pranhita\n4. Kabini\nHow many of the above are tributaries of the Godavari River?',
    stemHi:
      'निम्नलिखित नदियों पर विचार कीजिए:\n1. मंजीरा\n2. इंद्रावती\n3. प्राणहिता\n4. काबिनी\nउपर्युक्त में से कितनी गोदावरी नदी की सहायक नदियां हैं?',
    optionsEn: ['Only one', 'Only two', 'Only three', 'All four'],
    optionsHi: ['केवल एक', 'केवल दो', 'केवल तीन', 'सभी चार'],
    correctIndex: 2,
    explanationEn:
      'Manjira (right-bank), Indravati (left-bank), and Pranhita (left-bank) are major tributaries of the Godavari. Kabini is a major right-bank tributary of the Kaveri River.',
    explanationHi:
      'मंजीरा, इंद्रावती और प्राणहिता गोदावरी की सहायक नदियां हैं, जबकि काबिनी कावेरी नदी की प्रमुख सहायक नदी है।',
    sourceCitation: 'NCERT Class XI India: Physical Environment — Drainage System',
  },
  {
    questionId: 'gs_geo_003',
    paper: 'GS',
    subject: 'Geography',
    topicTag: 'Critical Minerals & Rare Earths',
    fingerprint: 'geography-lithium-monazite-kerala-odisha-reserves',
    difficultyStage: 4,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements regarding mineral resources in India:\n1. Monazite sands along the coastal tracts of Kerala and Odisha are a primary source of thorium.\n2. India has zero domestic production of copper and relies 100% on imports for copper ore.\nWhich of the statements given above is/are correct?',
    stemHi:
      'भारत में खनिज संसाधनों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. केरल और ओडिशा के तटीय क्षेत्रों में मोनाजाइट रेत थोरियम का प्राथमिक स्रोत है।\n2. भारत में तांबे का घरेलू उत्पादन शून्य है और वह तांबा अयस्क के लिए शत-प्रतिशत आयात पर निर्भर है।\nउपर्युक्त में से कौन-सा/से कथन सही है/हैं?',
    optionsEn: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    optionsHi: ['केवल 1', 'केवल 2', '1 और 2 दोनों', 'न तो 1, न ही 2'],
    correctIndex: 0,
    explanationEn:
      'Statement 1 is correct: India holds large monazite deposits in Kerala, Tamil Nadu, Odisha, and Andhra Pradesh. Statement 2 is incorrect: India produces copper ore domestically (notably Malanjkhand in MP, Khetri in Rajasthan, and Singhbhum in Jharkhand), though refined demand also involves imports.',
    explanationHi:
      'कथन 1 सही है। कथन 2 गलत है क्योंकि भारत में मध्य प्रदेश (मलांजखंड), राजस्थान (खेतड़ी) और झारखंड में तांबा अयस्क का घरेलू खनन होता है।',
    sourceCitation: 'Indian Bureau of Mines & Ministry of Mines Annual Report',
  },

  // ================= GS PAPER I (Economy) =================
  {
    questionId: 'gs_eco_001',
    paper: 'GS',
    subject: 'Economy',
    topicTag: 'RBI Monetary Policy Tools',
    fingerprint: 'economy-rbi-sdf-standing-deposit-facility-collateral',
    difficultyStage: 2,
    questionType: 'Conceptual',
    stemEn:
      'How does the Standing Deposit Facility (SDF) introduced by the Reserve Bank of India differ from the traditional Reverse Repo operation?',
    stemHi:
      'भारतीय रिजर्व बैंक द्वारा प्रारंभ की गई स्थायी जमा सुविधा (SDF) पारंपरिक रिवर्स रेपो परिचालन से किस प्रकार भिन्न है?',
    optionsEn: [
      'SDF requires commercial banks to pledge government securities as collateral.',
      'SDF enables the RBI to absorb excess liquidity without providing government securities as collateral.',
      'SDF is available only to Regional Rural Banks and Co-operative Banks.',
      'SDF operates as the upper ceiling of the Liquidity Adjustment Facility corridor.',
    ],
    optionsHi: [
      'SDF में वाणिज्यिक बैंकों को जमानत के रूप में सरकारी प्रतिभूतियां गिरवी रखनी पड़ती हैं।',
      'SDF आरबीआई को बिना सरकारी प्रतिभूतियों की जमानत दिए अतिरिक्त तरलता अवशोषित करने में सक्षम बनाती है।',
      'SDF केवल क्षेत्रीय ग्रामीण बैंकों और सहकारी बैंकों के लिए उपलब्ध है।',
      'SDF चलनिधि समायोजन सुविधा (LAF) कॉरिडोर की ऊपरी सीमा के रूप में कार्य करती है।',
    ],
    correctIndex: 1,
    explanationEn:
      'The SDF allows the RBI to absorb surplus liquidity from scheduled commercial banks without offering collateral (government securities), acting as the floor of the LAF corridor (below Repo Rate; MSF is the ceiling).',
    explanationHi:
      'SDF के अंतर्गत आरबीआई बिना किसी सरकारी प्रतिभूति (collateral) के बैंकों से अतिरिक्त तरलता अवशोषित कर सकता है और यह LAF कॉरिडोर की निचली सीमा (floor) के रूप में कार्य करती है।',
    sourceCitation: 'Reserve Bank of India — Monetary Policy Framework',
  },
  {
    questionId: 'gs_eco_002',
    paper: 'GS',
    subject: 'Economy',
    topicTag: 'Capital vs Revenue Expenditure',
    fingerprint: 'economy-union-budget-capital-expenditure-grants',
    difficultyStage: 3,
    questionType: 'Statement-based',
    stemEn:
      'Which of the following items are classified under Capital Expenditure of the Union Government of India?\n1. Loans extended by the Union Government to State Governments for capital asset creation\n2. Interest payments on existing public debt\n3. Acquisition of shares in a public sector enterprise\n4. Subsidies on fertilizers and food\nSelect the correct answer using the code below:',
    stemHi:
      'निम्नलिखित में से कौन-सी मदें भारत सरकार के पूंजीगत व्यय (Capital Expenditure) के अंतर्गत वर्गीकृत की जाती हैं?\n1. पूंजीगत परिसंपत्ति सृजन हेतु केंद्र सरकार द्वारा राज्य सरकारों को दिए गए ऋण\n2. वर्तमान सार्वजनिक ऋण पर ब्याज भुगतान\n3. सार्वजनिक क्षेत्र के उपक्रम में शेयरों का अधिग्रहण\n4. उर्वरक और खाद्य पर सब्सिडी\nनीचे दिए गए कूट का प्रयोग कर सही उत्तर चुनिए:',
    optionsEn: ['1 and 3 only', '2 and 4 only', '1, 3 and 4 only', '1, 2 and 3 only'],
    optionsHi: ['केवल 1 और 3', 'केवल 2 और 4', 'केवल 1, 3 और 4', 'केवल 1, 2 और 3'],
    correctIndex: 0,
    explanationEn:
      'Capital expenditure either creates physical/financial assets or reduces liabilities. Loans to States (1) and equity/share acquisition (3) create financial assets, whereas interest payments (2) and subsidies (4) are Revenue Expenditure.',
    explanationHi:
      'पूंजीगत व्यय से परिसंपत्ति का सृजन होता है या देनदारी कम होती है। राज्यों को ऋण (1) और शेयर अधिग्रहण (3) पूंजीगत व्यय हैं, जबकि ब्याज भुगतान और सब्सिडी राजस्व व्यय हैं।',
    sourceCitation: 'Union Budget Receipt & Expenditure Classification / NCERT Macroeconomics',
  },
  {
    questionId: 'gs_eco_003',
    paper: 'GS',
    subject: 'Economy',
    topicTag: 'Balance of Payments & Current Account',
    fingerprint: 'economy-bop-current-account-remittances-fdi',
    difficultyStage: 4,
    questionType: 'Statement-based',
    stemEn:
      'In India’s Balance of Payments (BoP) accounts, which of the following transactions are recorded under the Current Account?\n1. Merchandise exports and imports\n2. Private remittances sent by Indian workers abroad\n3. Foreign Direct Investment (FDI) inflows into Indian manufacturing\n4. External Commercial Borrowings (ECBs) raised by Indian corporates\nSelect the correct answer:',
    stemHi:
      'भारत के भुगतान संतुलन (BoP) खातों में निम्नलिखित में से कौन-से लेनदेन चालू खाते (Current Account) के अंतर्गत दर्ज किए जाते हैं?\n1. वस्तुओं का निर्यात और आयात\n2. विदेश में कार्यरत भारतीय श्रमिकों द्वारा भेजे गए निजी विप्रेषण\n3. भारतीय विनिर्माण में प्रत्यक्ष विदेशी निवेश (FDI) अंतर्वाह\n4. भारतीय कंपनियों द्वारा जुटाए गए बाह्य वाणिज्यिक उधार (ECB)\nसही उत्तर चुनिए:',
    optionsEn: ['1 and 2 only', '1, 2 and 3 only', '2 and 4 only', '3 and 4 only'],
    optionsHi: ['केवल 1 और 2', 'केवल 1, 2 और 3', 'केवल 2 और 4', 'केवल 3 और 4'],
    correctIndex: 0,
    explanationEn:
      'Merchandise trade (1) and net invisible transfers including private remittances (2) belong to the Current Account. FDI (3) and ECBs (4) alter cross-border asset/liability positions and belong to the Capital Account.',
    explanationHi:
      'वस्तु व्यापार (1) और निजी विप्रेषण (2) चालू खाते का हिस्सा हैं, जबकि FDI (3) और ECB (4) पूंजी खाते में दर्ज होते हैं।',
    sourceCitation: 'RBI Balance of Payments Manual & Economic Survey',
  },

  // ================= GS PAPER I (Environment) =================
  {
    questionId: 'gs_env_001',
    paper: 'GS',
    subject: 'Environment',
    topicTag: 'Wildlife Protection Act Schedules',
    fingerprint: 'environment-wpa-1972-amendment-2022-schedules',
    difficultyStage: 2,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements regarding the Wild Life (Protection) Amendment Act, 2022:\n1. It rationalized the number of schedules from six down to four by removing the schedule for vermin species.\n2. It inserted a dedicated schedule for specimens listed in the Appendices of CITES.\nWhich of the statements given above is/are correct?',
    stemHi:
      'वन्यजीव (संरक्षण) संशोधन अधिनियम, 2022 के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. इसने पीड़क जंतु (vermin) प्रजातियों की अनुसूची को हटाकर अनुसूचियों की संख्या छह से घटाकर चार कर दी।\n2. इसने CITES के परिशिष्टों में सूचीबद्ध नमूनों के लिए एक समर्पित अनुसूची जोड़ी।\nउपर्युक्त में से कौन-सा/से कथन सही है/हैं?',
    optionsEn: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    optionsHi: ['केवल 1', 'केवल 2', '1 और 2 दोनों', 'न तो 1, न ही 2'],
    correctIndex: 2,
    explanationEn:
      'Both statements are correct. The 2022 Amendment reduced the schedules from 6 to 4: Schedule I (highest protection), Schedule II (lesser protection), Schedule III (protected plants), and Schedule IV (CITES specimens), removing the separate vermin schedule (old Schedule V).',
    explanationHi:
      'दोनों कथन सही हैं। 2022 के संशोधन ने अनुसूचियों को 6 से घटाकर 4 कर दिया और CITES परिशिष्टों के लिए अनुसूची IV जोड़ी।',
    sourceCitation: 'The Wild Life (Protection) Amendment Act, 2022 — Gazette of India',
  },
  {
    questionId: 'gs_env_002',
    paper: 'GS',
    subject: 'Environment',
    topicTag: 'Ramsar Wetlands in India',
    fingerprint: 'environment-ramsar-montreux-record-keoladeo-loktak',
    difficultyStage: 3,
    questionType: 'Conceptual',
    stemEn:
      'Which pair of Indian Ramsar wetlands is currently listed on the Montreux Record, a register of wetland sites facing adverse ecological change?',
    stemHi:
      'भारतीय रामसर आर्द्रभूमियों का कौन-सा युग्म वर्तमान में मॉन्ट्रेक्स रिकॉर्ड (प्रतिकूल पारिस्थितिक परिवर्तन का सामना करने वाले स्थलों के रजिस्टर) में सूचीबद्ध है?',
    optionsEn: [
      'Chilika Lake and Wular Lake',
      'Keoladeo National Park and Loktak Lake',
      'Sambhar Lake and Kolleru Lake',
      'Deepor Beel and Ashtamudi Wetland',
    ],
    optionsHi: [
      'चिल्का झील और वुलर झील',
      'केवलादेव राष्ट्रीय उद्यान और लोकटक झील',
      'सांभर झील और कोल्लेरू झील',
      'दीपोर बील और अष्टमुडी आर्द्रभूमि',
    ],
    correctIndex: 1,
    explanationEn:
      'Keoladeo National Park (Rajasthan) and Loktak Lake (Manipur) are currently on the Montreux Record. Chilika Lake was earlier placed on the record in 1993 and removed in 2002 following successful restoration.',
    explanationHi:
      'केवलादेव राष्ट्रीय उद्यान (राजस्थान) और लोकटक झील (मणिपुर) वर्तमान में मॉन्ट्रेक्स रिकॉर्ड में शामिल हैं। चिल्का झील को सफल संरक्षण के बाद 2002 में इस सूची से हटा दिया गया था।',
    sourceCitation: 'Ramsar Convention Secretariat & MoEFCC',
  },
  {
    questionId: 'gs_env_003',
    paper: 'GS',
    subject: 'Environment',
    topicTag: 'Carbon Border & Climate Finance',
    fingerprint: 'environment-paris-agreement-article6-carbon-markets',
    difficultyStage: 5,
    questionType: 'Statement-based',
    stemEn:
      'With reference to Article 6 of the Paris Agreement, consider the following statements:\n1. Article 6.2 provides a framework for bilateral or multilateral transfer of Internationally Transferred Mitigation Outcomes (ITMOs).\n2. Article 6.4 establishes a centralized UN-supervised crediting mechanism replacing the Clean Development Mechanism (CDM).\n3. Under Article 6, "corresponding adjustments" are applied to prevent double counting of emission reductions.\nHow many of the above statements are correct?',
    stemHi:
      'पेरिस समझौते के अनुच्छेद 6 के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. अनुच्छेद 6.2 अंतर्राष्ट्रीय स्तर पर हस्तांतरित शमन परिणामों (ITMOs) के द्विपक्षीय या बहुपक्षीय हस्तांतरण के लिए एक ढांचा प्रदान करता है।\n2. अनुच्छेद 6.4 स्वच्छ विकास तंत्र (CDM) के स्थान पर एक केंद्रीकृत संयुक्त राष्ट्र-पर्यवेक्षित क्रेडिट तंत्र स्थापित करता है।\n3. अनुच्छेद 6 के अंतर्गत उत्सर्जन कटौती की दोहरी गणना को रोकने के लिए "तदनुरूपी समायोजन" लागू किए जाते हैं।\nउपर्युक्त में से कितने कथन सही हैं?',
    optionsEn: ['Only one', 'Only two', 'All three', 'None'],
    optionsHi: ['केवल एक', 'केवल दो', 'सभी तीन', 'कोई नहीं'],
    correctIndex: 2,
    explanationEn:
      'All three statements accurately describe Article 6 mechanisms under the Paris Agreement (operationalized at COP26 Glasgow and COP29 Baku).',
    explanationHi:
      'सभी तीन कथन पेरिस समझौते के अनुच्छेद 6 तंत्र का सही वर्णन करते हैं।',
    sourceCitation: 'UNFCCC Paris Agreement Article 6 Guidelines',
  },

  // ================= GS PAPER I (General Science) =================
  {
    questionId: 'gs_sci_001',
    paper: 'GS',
    subject: 'General Science',
    topicTag: 'CRISPR Gene Editing & Cas9',
    fingerprint: 'science-crispr-cas9-rna-guided-endonuclease',
    difficultyStage: 2,
    questionType: 'Conceptual',
    stemEn:
      'In biotechnology, what role does the guide RNA (gRNA) play in the CRISPR-Cas9 genome editing system?',
    stemHi:
      'जैव प्रौद्योगिकी में CRISPR-Cas9 जीनोम संपादन प्रणाली में गाइड आरएनए (gRNA) क्या भूमिका निभाता है?',
    optionsEn: [
      'It supplies cellular ATP required for DNA ligation.',
      'It directs the Cas9 enzyme to a specific target DNA sequence via complementary base pairing.',
      'It acts as an antibiotic resistance marker for bacterial selection.',
      'It converts single-stranded RNA directly into viral capsids.',
    ],
    optionsHi: [
      'यह डीएनए बंधन के लिए आवश्यक कोशिकीय एटीपी प्रदान करता है।',
      'यह पूरक क्षार युग्मन के माध्यम से Cas9 एंजाइम को विशिष्ट लक्षित डीएनए अनुक्रम तक निर्देशित करता है।',
      'यह जीवाणु चयन के लिए एंटीबायोटिक प्रतिरोध मार्कर के रूप में कार्य करता है।',
      'यह एकल-रज्जुक आरएनए को सीधे वायरल कैप्सिड में परिवर्तित करता है।',
    ],
    correctIndex: 1,
    explanationEn:
      'In CRISPR-Cas9, the engineered guide RNA matches the target genomic sequence and steers the Cas9 endonuclease to create a precise double-strand break at that exact site.',
    explanationHi:
      'CRISPR-Cas9 में गाइड आरएनए लक्षित जीनोमिक अनुक्रम की पहचान कर Cas9 एंडोन्यूक्लिऐज को सटीक स्थान पर डीएनए काटने के लिए निर्देशित करता है।',
    sourceCitation: 'Nobel Prize in Chemistry 2020 Briefing & DBT India',
  },
  {
    questionId: 'gs_sci_002',
    paper: 'GS',
    subject: 'General Science',
    topicTag: 'ISRO Orbits & Aditya-L1',
    fingerprint: 'science-isro-lagrange-point-l1-halo-orbit',
    difficultyStage: 3,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements regarding the Sun-Earth Lagrange Point 1 (L1):\n1. A spacecraft placed in a halo orbit around L1 has the major advantage of continuously viewing the Sun without occultation or eclipses.\n2. L1 lies approximately 15 million km away from the Earth, roughly 10% of the Earth-Sun distance.\nWhich of the statements given above is/are correct?',
    stemHi:
      'सूर्य-पृथ्वी लैग्रेंज बिंदु 1 (L1) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. L1 के चारों ओर हेलो कक्षा में रखे गए अंतरिक्ष यान को बिना किसी ग्रहण या अवरोध के सूर्य का निरंतर अवलोकन करने का प्रमुख लाभ मिलता है।\n2. L1 पृथ्वी से लगभग 15 मिलियन किमी दूर स्थित है, जो पृथ्वी-सूर्य की दूरी का लगभग 10% है।\nउपर्युक्त में से कौन-सा/से कथन सही है/हैं?',
    optionsEn: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    optionsHi: ['केवल 1', 'केवल 2', '1 और 2 दोनों', 'न तो 1, न ही 2'],
    correctIndex: 0,
    explanationEn:
      'Statement 1 is correct. Statement 2 is incorrect: L1 lies at approximately 1.5 million km (15 lakh km) from Earth, which is roughly 1% (not 10%) of the 150 million km Earth-Sun distance.',
    explanationHi:
      'कथन 1 सही है। कथन 2 गलत है क्योंकि L1 पृथ्वी से लगभग 1.5 मिलियन किमी (15 लाख किमी) दूर है, जो पृथ्वी-सूर्य दूरी का लगभग 1% है।',
    sourceCitation: 'ISRO Aditya-L1 Mission Dossier',
  },

  // ================= GS PAPER I (Current Affairs) =================
  {
    questionId: 'gs_cur_001',
    paper: 'GS',
    subject: 'Current Affairs',
    topicTag: 'India Digital Public Infrastructure',
    fingerprint: 'current-affairs-dpi-upi-ondc-digilocker-global',
    difficultyStage: 2,
    questionType: 'Statement-based',
    stemEn:
      'With reference to India’s Digital Public Infrastructure (DPI), consider the following statements:\n1. Unified Payments Interface (UPI) operates over the NPCI switching infrastructure to enable interoperable instant bank-to-bank transfers.\n2. Open Network for Digital Commerce (ONDC) functions as a single centralized e-commerce marketplace owned by the Ministry of Commerce.\nWhich of the statements given above is/are correct?',
    stemHi:
      'भारत के डिजिटल पब्लिक इंफ्रास्ट्रक्चर (DPI) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. यूनिफाइड पेमेंट्स इंटरफेस (UPI) अंतर-संचालित त्वरित बैंक-से-बैंक हस्तांतरण को सक्षम करने के लिए NPCI स्विचिंग अवसंरचना पर कार्य करता है।\n2. ओपन नेटवर्क फॉर डिजिटल कॉमर्स (ONDC) वाणिज्य मंत्रालय के स्वामित्व वाले एक एकल केंद्रीकृत ई-कॉमर्स मार्केटप्लेस के रूप में कार्य करता है।\nउपर्युक्त में से कौन-सा/से कथन सही है/हैं?',
    optionsEn: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
    optionsHi: ['केवल 1', 'केवल 2', '1 और 2 दोनों', 'न तो 1, न ही 2'],
    correctIndex: 0,
    explanationEn:
      'Statement 1 is correct. Statement 2 is incorrect: ONDC is an open, decentralized protocol/network incorporated as a non-profit Section 8 company—not a centralized marketplace owned by the Ministry.',
    explanationHi:
      'कथन 1 सही है। कथन 2 गलत है क्योंकि ONDC एक खुला प्रोटोकॉल नेटवर्क (धारा 8 गैर-लाभकारी कंपनी) है, न कि मंत्रालय के स्वामित्व वाला कोई केंद्रीकृत मार्केटप्लेस।',
    sourceCitation: 'PIB / Ministry of Electronics & IT DPI Brief',
  },
  {
    questionId: 'gs_cur_002',
    paper: 'GS',
    subject: 'Current Affairs',
    topicTag: 'International Grouping & Maritime Corridors',
    fingerprint: 'current-affairs-imec-india-middle-east-europe-corridor',
    difficultyStage: 4,
    questionType: 'Conceptual',
    stemEn:
      'Which combination of infrastructure modalities forms the planned India–Middle East–Europe Economic Corridor (IMEC)?',
    stemHi:
      'प्रस्तावित भारत-मध्य पूर्व-यूरोप आर्थिक गलियारे (IMEC) में बुनियादी ढांचे के किन माध्यमों का संयोजन शामिल है?',
    optionsEn: [
      'A purely maritime shipping route via the Suez Canal only',
      'An eastern maritime corridor linking India to the Arabian Gulf and a northern rail-and-port network linking the Gulf to Europe',
      'A trans-continental highway passing exclusively through Central Asia and the Caucasus',
      'An undersea fibre-optic cable without physical freight logistics',
    ],
    optionsHi: [
      'केवल स्वेज नहर के माध्यम से एक विशुद्ध समुद्री शिपिंग मार्ग',
      'भारत को अरब की खाड़ी से जोड़ने वाला पूर्वी समुद्री गलियारा और खाड़ी को यूरोप से जोड़ने वाला उत्तरी रेल-एवं-बंदरगाह नेटवर्क',
      'विशेष रूप से मध्य एशिया और काकेशस से गुजरने वाला अंतर-महाद्वीपीय राजमार्ग',
      'बिना भौतिक माल ढुलाई के केवल समुद्र के भीतर फाइबर-ऑप्टिक केबल',
    ],
    correctIndex: 1,
    explanationEn:
      'IMEC comprises two corridors: an eastern sea corridor connecting Indian ports to Gulf ports, and a northern rail/port corridor crossing the Arabian Peninsula to Haifa and onwards to European ports, alongside clean hydrogen and digital cable links.',
    explanationHi:
      'IMEC में दो गलियारे शामिल हैं: भारत से खाड़ी बंदरगाहों तक पूर्वी समुद्री गलियारा और खाड़ी से यूरोप तक उत्तरी रेल-एवं-बंदरगाह नेटवर्क।',
    sourceCitation: 'Ministry of External Affairs — G20 New Delhi IMEC MoU',
  },

  // ================= Additional GS Items (Diversity across Stages 1-6) =================
  {
    questionId: 'gs_pol_006',
    paper: 'GS',
    subject: 'Polity',
    topicTag: 'Election Commission Appointment Act 2023',
    fingerprint: 'polity-cec-ec-selection-committee-2023-act',
    difficultyStage: 5,
    questionType: 'Statement-based',
    stemEn:
      'Under the Chief Election Commissioner and Other Election Commissioners (Appointment, Conditions of Service and Term of Office) Act, 2023, who among the following are members of the Selection Committee?\n1. The Prime Minister\n2. The Chief Justice of India\n3. The Leader of Opposition in the Lok Sabha\n4. A Union Cabinet Minister nominated by the Prime Minister\nSelect the correct answer:',
    stemHi:
      'मुख्य निर्वाचन आयुक्त और अन्य निर्वाचन आयुक्त अधिनियम, 2023 के अंतर्गत चयन समिति के सदस्य निम्नलिखित में से कौन हैं?\n1. प्रधानमंत्री\n2. भारत के मुख्य न्यायाधीश\n3. लोक सभा में विपक्ष के नेता\n4. प्रधानमंत्री द्वारा नामित एक केंद्रीय कैबिनेट मंत्री\nसही उत्तर चुनिए:',
    optionsEn: ['1, 2 and 3 only', '1, 3 and 4 only', '1 and 3 only', '1, 2, 3 and 4'],
    optionsHi: ['केवल 1, 2 और 3', 'केवल 1, 3 और 4', 'केवल 1 और 3', '1, 2, 3 और 4'],
    correctIndex: 1,
    explanationEn:
      'The 2023 Act places the Prime Minister (Chairperson), a Union Cabinet Minister nominated by the PM, and the Leader of Opposition in Lok Sabha (or leader of the largest opposition party) on the Selection Committee, replacing the CJI from the interim Anoop Baranwal ruling.',
    explanationHi:
      '2023 के अधिनियम के अनुसार चयन समिति में प्रधानमंत्री, प्रधानमंत्री द्वारा नामित केंद्रीय कैबिनेट मंत्री और लोक सभा में विपक्ष के नेता शामिल हैं (CJI इसमें शामिल नहीं हैं)।',
    sourceCitation: 'Gazette of India — CEC & Other ECs Act, 2023',
  },
  {
    questionId: 'gs_his_005',
    paper: 'GS',
    subject: 'History',
    topicTag: 'Ashokan Edicts & Prakrit Scripts',
    fingerprint: 'history-ashoka-brahmi-kharosthi-shahbazgarhi',
    difficultyStage: 6,
    questionType: 'Conceptual',
    stemEn:
      'Which script, written from right to left, was used in Ashoka’s Major Rock Edicts at Shahbazgarhi and Mansehra in the north-western region of the Mauryan Empire?',
    stemHi:
      'मौर्य साम्राज्य के उत्तर-पश्चिमी क्षेत्र में शाहबाजगढ़ी और मानसेहरा में अशोक के प्रमुख शिलालेखों में दाएं से बाएं लिखी जाने वाली किस लिपि का प्रयोग किया गया था?',
    optionsEn: ['Brahmi', 'Kharosthi', 'Sharada', 'Grantha'],
    optionsHi: ['ब्राह्मी', 'खरोष्ठी', 'शारदा', 'ग्रंथ'],
    correctIndex: 1,
    explanationEn:
      'While most Ashokan inscriptions across India are in Prakrit written in Brahmi (left to right), those in the north-west at Shahbazgarhi and Mansehra are written in Kharosthi (right to left).',
    explanationHi:
      'उत्तर-पश्चिम में शाहबाजगढ़ी और मानसेहरा के अशोक के अभिलेख खरोष्ठी लिपि (दाएं से बाएं) में लिखे गए हैं।',
    sourceCitation: 'Upinder Singh — A History of Ancient & Early Medieval India',
  },
  {
    questionId: 'gs_geo_004',
    paper: 'GS',
    subject: 'Geography',
    topicTag: 'Jet Streams & Western Disturbances',
    fingerprint: 'geography-western-disturbances-mediterranean-rabi',
    difficultyStage: 6,
    questionType: 'Statement-based',
    stemEn:
      'Consider the following statements regarding Western Disturbances:\n1. They are extratropical storms originating over the Mediterranean and Caspian Sea regions.\n2. They are steered into northern India during winter by the Subtropical Westerly Jet Stream.\n3. They are crucial for winter snowfall in the Himalayas and Rabi crops like wheat.\nHow many of the above statements are correct?',
    stemHi:
      'पश्चिमी विक्षोभ के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n1. ये भूमध्यसागरीय और कैस्पियन सागर क्षेत्रों से उत्पन्न होने वाले बहिर्-उष्णकटिबंधीय तूफान हैं।\n2. शीत ऋतु के दौरान उपोष्णकटिबंधीय पश्चिमी जेट स्ट्रीम इन्हें उत्तरी भारत की ओर लाती है।\n3. ये हिमालय में शीतकालीन हिमपात और गेहूं जैसी रबी फसलों के लिए महत्वपूर्ण हैं।\nउपर्युक्त में से कितने कथन सही हैं?',
    optionsEn: ['Only one', 'Only two', 'All three', 'None'],
    optionsHi: ['केवल एक', 'केवल दो', 'सभी तीन', 'कोई नहीं'],
    correctIndex: 2,
    explanationEn:
      'All three statements are correct. Western Disturbances originate as extratropical cyclones over the Mediterranean/West Asia and travel eastward along the Subtropical Westerly Jet Stream.',
    explanationHi:
      'सभी तीन कथन सही हैं। पश्चिमी विक्षोभ भूमध्य सागर से उत्पन्न होकर पश्चिमी जेट स्ट्रीम द्वारा उत्तर भारत में शीतकालीन वर्षा व हिमपात लाते हैं।',
    sourceCitation: 'NCERT Class XI — Climate & IMD Synoptic Notes',
  },
  {
    questionId: 'gs_eco_004',
    paper: 'GS',
    subject: 'Economy',
    topicTag: 'G-Sec Bond Yields & Prices',
    fingerprint: 'economy-bond-yields-prices-inverse-relationship',
    difficultyStage: 6,
    questionType: 'Conceptual',
    stemEn:
      'When market interest rates rise sharply in an economy, what is the immediate directional impact on the market price and yield of an existing fixed-coupon Government Security (G-Sec)?',
    stemHi:
      'जब किसी अर्थव्यवस्था में बाजार ब्याज दरें तेजी से बढ़ती हैं, तो मौजूदा निश्चित-कूपन सरकारी प्रतिभूति (G-Sec) के बाजार मूल्य और प्रतिफल (Yield) पर तत्काल क्या प्रभाव पड़ता है?',
    optionsEn: [
      'Both bond price and yield increase.',
      'Bond price falls while its yield rises.',
      'Bond price rises while its yield falls.',
      'Both bond price and yield remain unchanged until maturity.',
    ],
    optionsHi: [
      'बॉन्ड मूल्य और प्रतिफल दोनों बढ़ते हैं।',
      'बॉन्ड मूल्य घटता है जबकि प्रतिफल बढ़ता है।',
      'बॉन्ड मूल्य बढ़ता है जबकि प्रतिफल घटता है।',
      'परिपक्वता तक बॉन्ड मूल्य और प्रतिफल दोनों अपरिवर्तित रहते हैं।',
    ],
    correctIndex: 1,
    explanationEn:
      'Bond prices and yields move inversely. When prevailing interest rates rise, older fixed-coupon bonds become less attractive unless sold at a discount, lowering their market price and raising effective yield.',
    explanationHi:
      'बॉन्ड के मूल्य और प्रतिफल में विपरीत संबंध होता है। ब्याज दरें बढ़ने पर मौजूदा बॉन्ड का बाजार मूल्य गिरता है और प्रतिफल बढ़ता है।',
    sourceCitation: 'RBI Government Securities Market Primer',
  },
  {
    questionId: 'gs_env_004',
    paper: 'GS',
    subject: 'Environment',
    topicTag: 'Nitrogen Cycle & Eutrophication',
    fingerprint: 'environment-eutrophication-hypoxia-algal-bloom',
    difficultyStage: 1,
    questionType: 'Conceptual',
    stemEn:
      'Cultural eutrophication of freshwater lakes primarily leads to massive fish mortality because:',
    stemHi:
      'मीठे पानी की झीलों का सांस्कृतिक सुपोषण (Cultural Eutrophication) मुख्य रूप से बड़े पैमाने पर मछलियों की मृत्यु का कारण बनता है क्योंकि:',
    optionsEn: [
      'Algal blooms directly increase water salinity above ocean levels.',
      'Microbial decomposition of dead algal biomass rapidly depletes dissolved oxygen (hypoxia).',
      'Nitrates lower water pH below 2.0 across the entire water column.',
      'Excess sunlight heats surface water above 60°C.',
    ],
    optionsHi: [
      'शैवाल प्रस्फुटन सीधे जल की लवणता को महासागर के स्तर से ऊपर बढ़ा देता है।',
      'मृत शैवाल के सूक्ष्मजीवी अपघटन से जल में घुली हुई ऑक्सीजन तेजी से समाप्त हो जाती है (हाइपोक्सिया)।',
      'नाइट्रेट पूरे जल स्तंभ का पीएच 2.0 से नीचे कर देते हैं।',
      'अतिरिक्त सूर्य का प्रकाश सतही जल को 60°C से अधिक गर्म कर देता है।',
    ],
    correctIndex: 1,
    explanationEn:
      'Nutrient enrichment (nitrates/phosphates) triggers dense algal blooms; when those algae die, aerobic bacteria consume dissolved oxygen during decomposition, creating hypoxic dead zones.',
    explanationHi:
      'पोषक तत्वों की अधिकता से शैवाल बढ़ते हैं और उनके मरने पर अपघटक जीवाणु घुली हुई ऑक्सीजन का उपभोग कर लेते हैं, जिससे हाइपोक्सिया की स्थिति बनती है।',
    sourceCitation: 'NCERT Class XII Biology — Environmental Issues',
  },
  {
    questionId: 'gs_sci_003',
    paper: 'GS',
    subject: 'General Science',
    topicTag: 'mRNA Vaccines vs Viral Vector',
    fingerprint: 'science-mrna-vaccine-ribosome-spike-protein',
    difficultyStage: 4,
    questionType: 'Conceptual',
    stemEn:
      'Which statement accurately distinguishes an mRNA vaccine from a traditional live-attenuated vaccine?',
    stemHi:
      'निम्नलिखित में से कौन-सा कथन mRNA वैक्सीन को पारंपरिक जीवित-क्षीण (live-attenuated) वैक्सीन से सटीक रूप से अलग करता है?',
    optionsEn: [
      'An mRNA vaccine integrates directly into the human host cell nuclear DNA.',
      'An mRNA vaccine delivers synthetic genetic instructions so host ribosomes synthesize a harmless viral antigen without introducing the live pathogen.',
      'An mRNA vaccine cannot trigger T-cell mediated immunity.',
      'An mRNA vaccine requires culturing live pathogens in embryonated eggs.',
    ],
    optionsHi: [
      'mRNA वैक्सीन सीधे मानव मेजबान कोशिका के नाभिकीय डीएनए में एकीकृत हो जाती है।',
      'mRNA वैक्सीन सिंथेटिक आनुवंशिक निर्देश देती है ताकि बिना जीवित रोगजनक के मेजबान राइबोसोम एक हानिरहित वायरल एंटीजन बना सकें।',
      'mRNA वैक्सीन टी-कोशिका प्रतिरक्षा उत्पन्न नहीं कर सकती।',
      'mRNA वैक्सीन के लिए अंडों में जीवित रोगजनकों का संवर्धन आवश्यक होता है।',
    ],
    correctIndex: 1,
    explanationEn:
      'mRNA vaccines deliver lipid-nanoparticle-encapsulated mRNA to the cytoplasm where ribosomes translate it into a target protein (e.g., spike protein). It never enters the nucleus or alters host DNA.',
    explanationHi:
      'mRNA वैक्सीन कोशिकाद्रव्य में राइबोसोम को लक्ष्य प्रोटीन बनाने का निर्देश देती है और कोशिका के नाभिक या डीएनए में प्रवेश नहीं करती।',
    sourceCitation: 'WHO Vaccine Science Briefing & ICMR',
  },

  // ================= CSAT PAPER II =================
  {
    questionId: 'csat_comp_001',
    paper: 'CSAT',
    subject: 'Comprehension',
    topicTag: 'Passage Inference Urban Water',
    fingerprint: 'csat-comp-urban-groundwater-recharge-corridors',
    difficultyStage: 1,
    questionType: 'Passage Inference',
    passageEn:
      'Passage: Modern Indian cities frequently treat urban flooding and groundwater depletion as unrelated civic crises. In reality, replacing permeable wetlands and storm channels with impervious concrete prevents monsoon runoff from recharging deep aquifers during July–September, forcing municipalities to pump water from ever-deeper borewells during April–May.',
    passageHi:
      'गद्यांश: आधुनिक भारतीय शहर अक्सर शहरी बाढ़ और भूजल की कमी को असंबद्ध नागरिक संकट मानते हैं। वास्तव में, पारगम्य आर्द्रभूमियों और वर्षा नालों को अभेद्य कंक्रीट से बदलने से जुलाई-सितंबर के दौरान मानसूनी जल गहरे जलभृतों को रिचार्ज नहीं कर पाता, जिससे अप्रैल-मई में नगरपालिकाओं को गहरे बोरवेल से पानी निकालना पड़ता है।',
    stemEn: 'Which of the following is the most logical and rational inference that can be drawn from the passage?',
    stemHi: 'उपर्युक्त गद्यांश से निम्नलिखित में से कौन-सा सबसे तार्किक और विवेकपूर्ण निष्कर्ष निकाला जा सकता है?',
    optionsEn: [
      'Urban flooding can only be stopped by banning borewells in April and May.',
      'Restoring permeable wetlands and natural drainage can simultaneously mitigate urban flooding and summer water scarcity.',
      'Concrete infrastructure should be replaced entirely with mud roads across all cities.',
      'Monsoon rainfall in India has declined sharply over the past decade.',
    ],
    optionsHi: [
      'अप्रैल और मई में बोरवेल पर प्रतिबंध लगाकर ही शहरी बाढ़ को रोका जा सकता है।',
      'पारगम्य आर्द्रभूमियों और प्राकृतिक जल निकासी को बहाल करने से शहरी बाढ़ और ग्रीष्मकालीन जल संकट दोनों को कम किया जा सकता है।',
      'सभी शहरों में कंक्रीट के बुनियादी ढांचे को पूरी तरह मिट्टी की सड़कों से बदल दिया जाना चाहिए।',
      'पिछले दशक में भारत में मानसूनी वर्षा में भारी गिरावट आई है।',
    ],
    correctIndex: 1,
    explanationEn:
      'The passage explicitly links impervious surfaces to both monsoon runoff flooding and failed aquifer recharge causing summer scarcity. Restoring permeable drainage addresses both together. Options A, C, and D go beyond the scope of the passage.',
    explanationHi:
      'गद्यांश स्पष्ट रूप से कंक्रीटीकरण को बाढ़ और भूजल संकट दोनों से जोड़ता है, अतः आर्द्रभूमियों की बहाली दोनों समस्याओं को हल करने में सहायक है।',
    sourceCitation: 'UPSC CSAT Passage Reasoning Pattern',
  },
  {
    questionId: 'csat_comp_002',
    paper: 'CSAT',
    subject: 'Comprehension',
    topicTag: 'Assumption & Corollary Climate',
    fingerprint: 'csat-comp-soil-organic-carbon-regenerative',
    difficultyStage: 3,
    questionType: 'Passage Corollary',
    passageEn:
      'Passage: Raising crop yields solely through synthetic nitrogen fertilizers has yielded diminishing marginal returns while degrading soil microbial diversity. Integrating leguminous cover crops and residue mulching rebuilds soil organic carbon, which improves moisture retention during erratic dry spells.',
    passageHi:
      'गद्यांश: केवल सिंथेटिक नाइट्रोजन उर्वरकों के माध्यम से फसल की उपज बढ़ाने से सीमांत लाभ कम हुआ है और मृदा सूक्ष्मजीव विविधता का ह्रास हुआ है। दलहनी आवरण फसलों और फसल अवशेष पलवार को एकीकृत करने से मृदा जैविक कार्बन का पुनर्निर्माण होता है, जो अनियमित सूखे के दौरान नमी धारण क्षमता को बढ़ाता है।',
    stemEn: 'Which one of the following statements best reflects the crux of the passage?',
    stemHi: 'निम्नलिखित में से कौन-सा कथन गद्यांश के मर्म को सर्वोत्तम रूप से दर्शाता है?',
    optionsEn: [
      'Synthetic fertilizers must be outlawed immediately across all developing nations.',
      'Soil organic carbon restoration builds climate resilience while addressing declining chemical-input efficiency.',
      'Leguminous crops require twice as much irrigation as cereal crops.',
      'Microbial diversity has no bearing on crop resilience during dry spells.',
    ],
    optionsHi: [
      'सभी विकासशील देशों में सिंथेटिक उर्वरकों पर तुरंत प्रतिबंध लगाया जाना चाहिए।',
      'मृदा जैविक कार्बन की बहाली रासायनिक आदानों की घटती दक्षता को दूर करते हुए जलवायु लचीलापन बनाती है।',
      'दलहनी फसलों को अनाज की फसलों की तुलना में दोगुनी सिंचाई की आवश्यकता होती है।',
      'सूखे के दौरान फसल की सहनशीलता पर सूक्ष्मजीव विविधता का कोई प्रभाव नहीं पड़ता।',
    ],
    correctIndex: 1,
    explanationEn:
      'Option B captures both halves of the argument: diminishing returns from synthetic-only inputs and climate resilience via soil organic carbon. Option A is extreme; C and D contradict or lack support.',
    explanationHi:
      'विकल्प B गद्यांश के दोनों मुख्य बिंदुओं—सिंथेटिक उर्वरकों की घटती दक्षता और मृदा जैविक कार्बन द्वारा जलवायु लचीलापन—को सही ढंग से समेटता है।',
    sourceCitation: 'UPSC CSAT Comprehension Pattern',
  },
  {
    questionId: 'csat_log_001',
    paper: 'CSAT',
    subject: 'Logical Reasoning',
    topicTag: 'Syllogisms & Necessary Conclusions',
    fingerprint: 'csat-logic-syllogism-policy-researchers-analysts',
    difficultyStage: 2,
    questionType: 'Syllogism',
    stemEn:
      'Statements:\n1. All civil service mentors are subject researchers.\n2. No subject researcher is careless with citations.\nConclusions:\nI. No civil service mentor is careless with citations.\nII. Some subject researchers are civil service mentors.\nWhich of the conclusions logically follows?',
    stemHi:
      'कथन:\n1. सभी सिविल सेवा मार्गदर्शक विषय शोधकर्ता हैं।\n2. कोई भी विषय शोधकर्ता संदर्भों के प्रति लापरवाह नहीं है।\nनिष्कर्ष:\nI. कोई भी सिविल सेवा मार्गदर्शक संदर्भों के प्रति लापरवाह नहीं है।\nII. कुछ विषय शोधकर्ता सिविल सेवा मार्गदर्शक हैं।\nकौन-सा/से निष्कर्ष तार्किक रूप से अनुसरण करता/करते है/हैं?',
    optionsEn: ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither I nor II follows'],
    optionsHi: ['केवल I अनुसरण करता है', 'केवल II अनुसरण करता है', 'I और II दोनों अनुसरण करते हैं', 'न तो I, न ही II अनुसरण करता है'],
    correctIndex: 2,
    explanationEn:
      'Since all mentors are inside the set of subject researchers, and the set of subject researchers is disjoint from careless-with-citations, Conclusion I follows. Conversion of "All A are B" (assuming non-empty sets in UPSC standard logic) yields "Some B are A", so II also follows.',
    explanationHi:
      'चूंकि सभी मार्गदर्शक शोधकर्ताओं के समुच्चय में हैं और कोई शोधकर्ता लापरवाह नहीं है, इसलिए निष्कर्ष I और II दोनों तार्किक रूप से सही हैं।',
    sourceCitation: 'UPSC CSAT Logical Deduction',
  },
  {
    questionId: 'csat_num_001',
    paper: 'CSAT',
    subject: 'Numeracy',
    topicTag: 'Remainders & Modular Arithmetic',
    fingerprint: 'csat-num-remainder-power-7-divided-by-100',
    difficultyStage: 3,
    questionType: 'Number System',
    stemEn: 'What is the remainder when 7^100 is divided by 10?',
    stemHi: '7^100 को 10 से विभाजित करने पर शेषफल क्या होगा?',
    optionsEn: ['1', '3', '7', '9'],
    optionsHi: ['1', '3', '7', '9'],
    correctIndex: 0,
    explanationEn:
      'Remainder upon division by 10 equals the unit digit. Powers of 7 cycle unit digits every 4 steps: 7^1 = 7, 7^2 = 9, 7^3 = 3, 7^4 = 1. Since 100 is divisible by 4, 7^100 ends in 1.',
    explanationHi:
      '10 से भाग देने पर शेषफल इकाई अंक के बराबर होता है। 7 की घातों का इकाई अंक चक्र 4 (7, 9, 3, 1) है। चूंकि 100, 4 से विभाज्य है, अतः इकाई अंक 1 होगा।',
    sourceCitation: 'UPSC CSAT Quantitative Numeracy',
  },
  {
    questionId: 'csat_num_002',
    paper: 'CSAT',
    subject: 'Numeracy',
    topicTag: 'Permutations & Digit Constraints',
    fingerprint: 'csat-num-3digit-even-numbers-no-repetition',
    difficultyStage: 4,
    questionType: 'Combinatorics',
    stemEn:
      'How many distinct 3-digit even numbers can be formed using the digits 1, 2, 3, 4, 5 without repeating any digit?',
    stemHi:
      'अंक 1, 2, 3, 4, 5 का उपयोग करके बिना किसी अंक की पुनरावृत्ति किए कितनी भिन्न 3-अंकीय सम संख्याएं बनाई जा सकती हैं?',
    optionsEn: ['12', '24', '36', '48'],
    optionsHi: ['12', '24', '36', '48'],
    correctIndex: 1,
    explanationEn:
      'For the 3-digit number to be even, the units digit must be 2 or 4 (2 choices). The remaining two positions (hundreds and tens) can be filled from the remaining 4 digits in 4 × 3 = 12 ways. Total = 2 × 12 = 24.',
    explanationHi:
      'सम संख्या होने के लिए इकाई स्थान पर 2 या 4 (2 विकल्प) होना चाहिए। शेष दो स्थानों को बाकी 4 अंकों से 4 × 3 = 12 तरीकों से भरा जा सकता है। कुल = 2 × 12 = 24।',
    sourceCitation: 'UPSC CSAT Combinatorics Standard',
  },
  {
    questionId: 'csat_ana_001',
    paper: 'CSAT',
    subject: 'Analytical Ability',
    topicTag: 'Data Sufficiency Two Statements',
    fingerprint: 'csat-analytical-data-sufficiency-relative-ages',
    difficultyStage: 3,
    questionType: 'Data Sufficiency',
    stemEn:
      'Question: Who is the eldest among P, Q, and R?\nStatement 1: P is older than Q, and the difference between their ages is 4 years.\nStatement 2: R is younger than Q.\nWhich one of the following is correct in respect of the Question and the Statements?',
    stemHi:
      'प्रश्न: P, Q और R में सबसे बड़ा कौन है?\nकथन 1: P, Q से बड़ा है, और उनकी आयु का अंतर 4 वर्ष है।\nकथन 2: R, Q से छोटा है।\nप्रश्न और कथनों के संबंध में निम्नलिखित में से कौन-सा सही है?',
    optionsEn: [
      'Statement 1 alone is sufficient to answer the Question.',
      'Statement 2 alone is sufficient to answer the Question.',
      'Both Statement 1 and Statement 2 together are sufficient, but neither alone is sufficient.',
      'Even both Statements 1 and 2 together are not sufficient.',
    ],
    optionsHi: [
      'प्रश्न का उत्तर देने के लिए अकेला कथन 1 पर्याप्त है।',
      'प्रश्न का उत्तर देने के लिए अकेला कथन 2 पर्याप्त है।',
      'कथन 1 और कथन 2 दोनों मिलकर पर्याप्त हैं, लेकिन अकेला कोई भी पर्याप्त नहीं है।',
      'कथन 1 और कथन 2 दोनों मिलकर भी पर्याप्त नहीं हैं।',
    ],
    correctIndex: 2,
    explanationEn:
      'Statement 1 gives P > Q (no info on R). Statement 2 gives Q > R (no info on P). Combined, P > Q > R, uniquely identifying P as the eldest.',
    explanationHi:
      'कथन 1 से P > Q तथा कथन 2 से Q > R प्राप्त होता है। दोनों को मिलाकर P > Q > R स्पष्ट होता है कि P सबसे बड़ा है।',
    sourceCitation: 'UPSC CSAT Data Sufficiency Format',
  },
  {
    questionId: 'csat_di_001',
    paper: 'CSAT',
    subject: 'Data Interpretation',
    topicTag: 'Percentage Growth Comparison',
    fingerprint: 'csat-di-renewable-capacity-growth-percentage',
    difficultyStage: 2,
    questionType: 'Data Interpretation',
    stemEn:
      'A state’s solar capacity increased from 120 MW in 2024 to 168 MW in 2025, while its wind capacity rose from 200 MW to 250 MW over the same period. By how many percentage points did solar capacity growth exceed wind capacity growth?',
    stemHi:
      'एक राज्य की सौर ऊर्जा क्षमता 2024 में 120 MW से बढ़कर 2025 में 168 MW हो गई, जबकि इसी अवधि में पवन ऊर्जा क्षमता 200 MW से बढ़कर 250 MW हो गई। सौर क्षमता की वृद्धि दर पवन क्षमता की वृद्धि दर से कितने प्रतिशत अंक अधिक थी?',
    optionsEn: ['10 percentage points', '15 percentage points', '20 percentage points', '25 percentage points'],
    optionsHi: ['10 प्रतिशत अंक', '15 प्रतिशत अंक', '20 प्रतिशत अंक', '25 प्रतिशत अंक'],
    correctIndex: 1,
    explanationEn:
      'Solar growth = (168 − 120) / 120 = 48 / 120 = 40%. Wind growth = (250 − 200) / 200 = 50 / 200 = 25%. Difference = 40% − 25% = 15 percentage points.',
    explanationHi:
      'सौर वृद्धि = (168 − 120)/120 = 40%। पवन वृद्धि = (250 − 200)/200 = 25%। अंतर = 40% − 25% = 15 प्रतिशत अंक।',
    sourceCitation: 'UPSC CSAT Data Interpretation',
  },
  {
    questionId: 'csat_gma_001',
    paper: 'CSAT',
    subject: 'General Mental Ability',
    topicTag: 'Calendar Day Calculation',
    fingerprint: 'csat-gma-calendar-leap-year-day-shift',
    difficultyStage: 2,
    questionType: 'Calendar & Clock',
    stemEn: 'If 15 January 2024 was a Monday, what day of the week was 15 January 2025?',
    stemHi: 'यदि 15 जनवरी 2024 को सोमवार था, तो 15 जनवरी 2025 को सप्ताह का कौन-सा दिन था?',
    optionsEn: ['Tuesday', 'Wednesday', 'Thursday', 'Sunday'],
    optionsHi: ['मंगलवार', 'बुधवार', 'गुरुवार', 'रविवार'],
    correctIndex: 1,
    explanationEn:
      '2024 is a leap year and February 2024 falls between 15 Jan 2024 and 15 Jan 2025, adding 366 days = 52 weeks + 2 odd days. Monday + 2 days = Wednesday.',
    explanationHi:
      '2024 एक लीप वर्ष है और 15 जनवरी 2024 से 15 जनवरी 2025 के बीच 29 फरवरी आती है, अतः 2 विषम दिन होंगे। सोमवार + 2 = बुधवार।',
    sourceCitation: 'UPSC CSAT Mental Ability Standard',
  },
  {
    questionId: 'csat_dec_001',
    paper: 'CSAT',
    subject: 'Decision Making',
    topicTag: 'Administrative Ethics & Disaster Triage',
    fingerprint: 'csat-decision-district-magistrate-flood-relief-priority',
    difficultyStage: 5,
    questionType: 'Situational Decision',
    stemEn:
      'As District Disaster Officer during sudden flash floods, two communication channels report urgent needs: an isolated primary health centre holding critically ill patients whose backup generator fails in 2 hours, and a congested highway intersection causing traffic delays without casualties. Which action reflects sound administrative priority?',
    stemHi:
      'आकस्मिक बाढ़ के दौरान जिला आपदा अधिकारी के रूप में दो सूचनाएं मिलती हैं: एक दूरस्थ प्राथमिक स्वास्थ्य केंद्र जहां गंभीर रोगी हैं और उसका जनरेटर 2 घंटे में बंद होने वाला है, तथा एक व्यस्त राजमार्ग चौराहा जहां बिना किसी जनहानि के यातायात जाम है। कौन-सी कार्रवाई उचित प्रशासनिक प्राथमिकता दर्शाती है?',
    optionsEn: [
      'Direct primary rescue teams and mobile power units to the health centre first while assigning local traffic police to manage highway diversion.',
      'Clear the highway traffic first because more commuters are affected numerically.',
      'Wait for state headquarters to issue a written order before deploying any team.',
      'Suspend relief operations until floodwaters recede naturally.',
    ],
    optionsHi: [
      'पहले स्वास्थ्य केंद्र में बचाव दल और मोबाइल पावर यूनिट भेजना तथा राजमार्ग डायवर्जन के लिए स्थानीय यातायात पुलिस को तैनात करना।',
      'पहले राजमार्ग यातायात साफ कराना क्योंकि संख्यात्मक रूप से अधिक यात्री प्रभावित हैं।',
      'किसी भी दल को तैनात करने से पहले राज्य मुख्यालय के लिखित आदेश की प्रतीक्षा करना।',
      'बाढ़ का पानी स्वाभाविक रूप से उतरने तक राहत कार्य स्थगित रखना।',
    ],
    correctIndex: 0,
    explanationEn:
      'Preserving human life and critical medical infrastructure takes foremost priority in disaster triage, while delegating routine traffic diversion to local police ensures both situations are handled responsibly.',
    explanationHi:
      'आपदा प्रबंधन में जीवन रक्षा और चिकित्सा सेवाओं को सर्वोच्च प्राथमिकता दी जाती है, साथ ही यातायात प्रबंधन स्थानीय पुलिस को सौंपकर दोनों स्थितियों को संभाला जाता है।',
    sourceCitation: 'NDMA & UPSC Administrative Ethics Standard',
  },
];
