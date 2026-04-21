import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const resources = {
  en: {
    translation: {
      "common": {
        "language": "Language",
        "profile": "Profile",
        "logout": "Logout",
        "save": "Save",
        "ok": "OK",
        "success": "Success",
        "error": "Error",
        "dashboard": "Dashboard",
        "transactions": "Transactions",
        "partner": "Partner",
        "devotee": "Devotee",
        "date": "Date",
        "time": "Time",
        "guide": "Setup Guide"
      },
      "language_modal": {
        "title": "Select Language",
        "english": "English",
        "hindi": "Hindi",
        "marathi": "Marathi"
      },
      "home": {
        "headline": "The Digital Sanctuary",
        "subtitle": "Manage puja operations, track executions, and deliver spiritual experiences seamlessly.",
        "login": "Log In",
        "signup": "Sign Up"
      },
      "role": {
        "step": "Step 1 of 2",
        "title": "Choose your role",
        "subtitle": "Select how you will be engaging with 3i Onetra today.",
        "partner_title": "Partner",
        "partner_desc": "Login as Temple Owner, Admin or Pandit.",
        "user_title": "User",
        "user_desc": "Login as a Devotee to book and view pujas."
      },
      "auth": {
        "step": "Step 2 of 2",
        "welcome_back": "Welcome back",
        "create_account": "Create an account",
        "login_portal": "Log in to your {{role}} portal.",
        "signup_portal": "Sign up as a new {{role}}.",
        "name": "Full Name",
        "email": "Email Address or Phone",
        "password": "Password",
        "confirm_password": "Confirm Password",
        "forgot_password": "Forgot Password?",
        "login_as": "Login as {{role}}",
        "signup_as": "Sign Up as {{role}}",
        "placeholder_name": "Enter your name",
        "placeholder_email": "name@example.com",
        "placeholder_password": "••••••••",
        "error_required": "Please fill in all required fields.",
        "error_short_password": "Password must be at least 6 characters.",
        "error_password_mismatch": "Passwords do not match.",
        "error_network": "Network error. Please try again."
      },
      "owner_dashboard": {
        "welcome_back": "Welcome back,",
        "today_pujas": "Today's Pujas",
        "pending_actions": "Pending Actions",
        "active_queue": "Active Queue"
      },
      "customer_dashboard": {
        "pranam": "Pranam,",
        "total_bookings": "Total Bookings",
        "current_pujas": "Current Pujas",
        "list_of_pujas": "List of Pujas",
        "no_pujas_title": "No {{tab}} Pujas",
        "no_pujas_desc": "You have no {{tab}} pujas at the moment.",
        "tabs": {
          "All": "All",
          "Upcoming": "Upcoming",
          "Urgent": "Urgent",
          "Delayed": "Delayed",
          "Current": "Current",
          "Completed": "Completed"
        }
      },
      "create_puja": {
        "title": "Book New Puja",
        "headline": "Enter Puja Details",
        "subtitle": "Fill out the information below to schedule your puja and assign a Pandit.",
        "puja_type": "Puja Type / Name",
        "puja_type_placeholder": "e.g. Satyanarayan Puja, Griha Pravesh",
        "sankalp": "Sankalp (Intention)",
        "sankalp_placeholder": "Write your sankalp or intention here...",
        "gotra": "Gotra",
        "nakshatra": "Nakshatra",
        "birthday": "Birthday (for Sankalp)",
        "book_btn": "Book Puja"
      },
      "order_details": {
        "order_num": "Order",
        "unassigned": "Unassigned",
        "puja_details": "Puja Details",
        "devotee_details": "Devotee Details",
        "labels": {
          "assigned_pandit": "Assigned Pandit",
          "puja_selected": "Puja Selected",
          "expected_duration": "Expected Duration",
          "location_mode": "Location/Mode",
          "your_sankalp": "Your Sankalp",
          "customer_name": "Customer Name",
          "gotra": "Gotra",
          "nakshatra": "Nakshatra",
          "birthday": "Birthday",
          "sankalp_label": "Sankalp (Intention)"
        },
        "steps": {
          "avahan": "Avahan",
          "sankalp": "Sankalp",
          "havan": "Havan",
          "aarti": "Aarti",
          "prasad": "Prasad"
        },
        "permission_denied": "Allow media library access to upload videos.",
        "uploaded_title": "Uploaded",
        "uploaded_success": "{{step}} video uploaded successfully.",
        "upload_failed": "Upload Failed",
        "recordings_title": "Puja Recordings",
        "watch_btn": "Watch",
        "pending": "Pending",
        "documentation_title": "Puja Documentation",
        "documentation_subtitle": "Upload video evidence for each step",
        "status_uploaded": "Uploaded",
        "reupload_btn": "Re-upload",
        "upload_btn": "Upload"
      },
      "profile": {
        "update_success": "Profile updated successfully!",
        "update_error": "Failed to update profile.",
        "details_section": "Details Section",
        "display_name": "Display Name",
        "phone_number": "Phone Number",
        "experience": "Years of Experience",
        "basic_info": "Basic Information",
        "full_name": "Full Name",
        "astrological_section": "Astrological & Ritual Details",
        "gotra": "Gotra",
        "nakshatra": "Nakshatra",
        "birthday": "Birthday",
        "generic_sankalp": "Generic Sankalp",
        "sankalp_placeholder": "Default intention for your pujas"
      },
      "checklist": {
        "title": "Ritual Flow",
        "gps_verified": "Liveness: Verified",
        "gps_checking": "Checking GPS...",
        "completed": "Completed",
        "record_btn": "Record Video",
        "steps": {
          "kalash": { "title": "Kalash Sthapana", "desc": "Establish the Kalash with water, mango leaves, and coconut." },
          "gauri": { "title": "Gauri Ganesh Pujan", "desc": "Invoke Gauri-Ganesh with turmeric, kumkum, and flowers." },
          "navgraha": { "title": "Navgraha Shanti", "desc": "Chant mantras and offer oblations for the nine planets." },
          "aarti": { "title": "Main Aarti", "desc": "Complete the Aarti by lighting camphor and lamps." }
        }
      },
      "transactions": {
        "title": "Transactions",
        "order_status": "Order Status",
        "tabs": {
          "all": "All",
          "pending": "Pending",
          "paid": "Paid"
        }
      },
      "setup_guide": {
        "title": "Welcome to 3i Onetra",
        "description": "Your guide to our Digital Sanctuary",
        "voice_playing": "Speaking...",
        "controls": {
          "next": "Next",
          "back": "Back",
          "finish": "Let's Begin",
          "play_voice": "Play Guide Voice"
        },
        "slides": {
          "welcome": {
            "title": "Divine Connection, Digitally Perfected",
            "text": "3i Onetra bridges the gap between ancient traditions and modern technology, ensuring your spiritual journey is seamless and transparent.",
            "speech": "Welcome to 3i Onetra. We bridge ancient traditions with modern technology for a seamless spiritual journey."
          },
          "devotee": {
            "title": "Explore the Sacred",
            "text": "Search through a variety of Pujas, book your rituals instantly, and receive high-definition recordings of your personal ceremony.",
            "speech": "As a devotee, you can explore sacred rituals, book instantly, and watch your personalized puja recordings from anywhere."
          },
          "partner": {
            "title": "Empowering Divinity",
            "text": "Manage your schedules, use our GPS-verified checklists, and store video proofs for every ritual you perform with just one click.",
            "speech": "For our partners and pandits, we offer schedule management and GPS checklists to document your divinity with ease."
          }
        }
      }
    }
  },
  hi: {
    translation: {
      "common": {
        "language": "भाषा",
        "profile": "प्रोफ़ाइल",
        "logout": "लॉगआउट",
        "save": "सेव करें",
        "ok": "ठीक है",
        "success": "सफल",
        "error": "त्रुटि",
        "dashboard": "डैशबोर्ड",
        "transactions": "लेन-देने",
        "partner": "साझेदार",
        "devotee": "भक्त",
        "date": "तारीख",
        "time": "समय",
        "guide": "मार्गदर्शिका"
      },
      "language_modal": {
        "title": "भाषा चुनें",
        "english": "English",
        "hindi": "हिन्दी",
        "marathi": "मराठी"
      },
      "home": {
        "headline": "डिजिटल अभयारण्य",
        "subtitle": "पूजा संचालन संभालें, प्रक्रियाओं को ट्रैक करें और आध्यात्मिक अनुभव सहज बनाएं।",
        "login": "लॉग इन करें",
        "signup": "साइन अप करें"
      },
      "role": {
        "step": "चरण 1 / 2",
        "title": "अपनी भूमिका चुनें",
        "subtitle": "आज आप 3i Onetra का उपयोग किस रूप में करेंगे, चुनें।",
        "partner_title": "साझेदार",
        "partner_desc": "मंदिर मालिक, एडमिन या पंडित के रूप में लॉगिन करें।",
        "user_title": "भक्त",
        "user_desc": "भक्त के रूप में लॉगिन करें और पूजा बुक/देखें।"
      },
      "auth": {
        "step": "चरण 2 / 2",
        "welcome_back": "फिर से स्वागत है",
        "create_account": "नया खाता बनाएं",
        "login_portal": "अपने {{role}} पोर्टल में लॉग इन करें।",
        "signup_portal": "नए {{role}} के रूप में साइन अप करें।",
        "name": "पूरा नाम",
        "email": "ईमेल या फोन",
        "password": "पासवर्ड",
        "confirm_password": "पासवर्ड की पुष्टि करें",
        "forgot_password": "पासवर्ड भूल गए?",
        "login_as": "{{role}} के रूप में लॉगिन",
        "signup_as": "{{role}} के रूप में साइन अप",
        "placeholder_name": "अपना नाम दर्ज करें",
        "placeholder_email": "name@example.com",
        "placeholder_password": "••••••••",
        "error_required": "कृपया सभी आवश्यक फ़ील्ड भरें।",
        "error_short_password": "पासवर्ड कम से कम 6 अक्षर का होना चाहिए।",
        "error_password_mismatch": "पासवर्ड मेल नहीं खाते।",
        "error_network": "नेटवर्क त्रुटि। कृपया फिर प्रयास करें।"
      },
      "owner_dashboard": {
        "welcome_back": "फिर से स्वागत है,",
        "today_pujas": "आज की पूजा",
        "pending_actions": "लंबित कार्य",
        "active_queue": "सक्रिय कतार"
      },
      "customer_dashboard": {
        "pranam": "प्रणाम,",
        "total_bookings": "कुल बुकिंग",
        "current_pujas": "वर्तमान पूजा",
        "list_of_pujas": "पूजाओं की सूची",
        "no_pujas_title": "{{tab}} पूजा नहीं",
        "no_pujas_desc": "इस समय आपकी कोई {{tab}} पूजा नहीं है।",
        "tabs": {
          "All": "सभी",
          "Upcoming": "आगामी",
          "Urgent": "अत्यावश्यक",
          "Delayed": "विलंबित",
          "Current": "चालू",
          "Completed": "पूर्ण"
        }
      },
      "create_puja": {
        "title": "नई पूजा बुक करें",
        "headline": "पूजा विवरण भरें",
        "subtitle": "नीचे विवरण भरकर पूजा शेड्यूल करें और पंडित असाइन करें।",
        "puja_type": "पूजा प्रकार / नाम",
        "puja_type_placeholder": "उदा. सत्यनारायण पूजा, गृह प्रवेश",
        "sankalp": "संकल्प (उद्देश्य)",
        "sankalp_placeholder": "अपना संकल्प यहां लिखें...",
        "gotra": "गोत्र",
        "nakshatra": "नक्षत्र",
        "birthday": "जन्मतिथि (संकल्प हेतु)",
        "book_btn": "पूजा बुक करें"
      },
      "order_details": {
        "order_num": "ऑर्डर",
        "unassigned": "असाइन नहीं",
        "puja_details": "पूजा विवरण",
        "devotee_details": "भक्त विवरण",
        "labels": {
          "assigned_pandit": "नियुक्त पंडित",
          "puja_selected": "चयनित पूजा",
          "expected_duration": "अनुमानित अवधि",
          "location_mode": "स्थान/मोड",
          "your_sankalp": "आपका संकल्प",
          "customer_name": "ग्राहक नाम",
          "gotra": "गोत्र",
          "nakshatra": "नक्षत्र",
          "birthday": "जन्मतिथि",
          "sankalp_label": "संकल्प (उद्देश्य)"
        },
        "steps": {
          "avahan": "आवाहन",
          "sankalp": "संकल्प",
          "havan": "हवन",
          "aarti": "आरती",
          "prasad": "प्रसाद"
        },
        "permission_denied": "वीडियो अपलोड करने के लिए मीडिया एक्सेस की अनुमति दें।",
        "uploaded_title": "अपलोड किया गया",
        "uploaded_success": "{{step}} वीडियो सफलतापूर्वक अपलोड हो गया।",
        "upload_failed": "अपलोड विफल",
        "recordings_title": "पूजा रिकॉर्डिंग",
        "watch_btn": "देखें",
        "pending": "लंबित",
        "documentation_title": "पूजा दस्तावेज़ीकरण",
        "documentation_subtitle": "प्रत्येक चरण के लिए वीडियो प्रमाण अपलोड करें",
        "status_uploaded": "अपलोड किया गया",
        "reupload_btn": "फिर से अपलोड करें",
        "upload_btn": "अपलोड"
      },
      "profile": {
        "update_success": "प्रोफ़ाइल सफलतापूर्वक अपडेट हुई!",
        "update_error": "प्रोफ़ाइल अपडेट करने में विफल।",
        "details_section": "विवरण अनुभाग",
        "display_name": "डिस्प्ले नाम",
        "phone_number": "फोन नंबर",
        "experience": "अनुभव के वर्ष",
        "basic_info": "मूल जानकारी",
        "full_name": "पूरा नाम",
        "astrological_section": "ज्योतिषीय और वैदिक विवरण",
        "gotra": "गोत्र",
        "nakshatra": "नक्षत्र",
        "birthday": "जन्मतिथि",
        "generic_sankalp": "सामान्य संकल्प",
        "sankalp_placeholder": "पूजा के लिए डिफ़ॉल्ट उद्देश्य"
      },
      "checklist": {
        "title": "पूजन विधि",
        "gps_verified": "लाइवनेस: सत्यापित",
        "gps_checking": "GPS जांच हो रही है...",
        "completed": "पूर्ण",
        "record_btn": "वीडियो रिकॉर्ड करें",
        "steps": {
          "kalash": { "title": "कलश स्थापना", "desc": "जल, आम के पत्ते और नारियल से कलश स्थापित करें।" },
          "gauri": { "title": "गौरी गणेश पूजन", "desc": "हल्दी, कुमकुम और पुष्प से गौरी-गणेश का आवाहन करें।" },
          "navgraha": { "title": "नवग्रह शांति", "desc": "नौ ग्रहों के लिए मंत्रोच्चार और आहुति दें।" },
          "aarti": { "title": "मुख्य आरती", "desc": "कपूर और दीप प्रज्वलित कर आरती सम्पन्न करें।" }
        }
      },
      "transactions": {
        "title": "लेन-देन",
        "order_status": "ऑर्डर की स्थिति",
        "tabs": {
          "all": "सभी",
          "pending": "लंबित",
          "paid": "भुगतान हो गया"
        }
      },
      "setup_guide": {
        "title": "3i Onetra में आपका स्वागत है",
        "description": "डिजिटल अभयारण्य के लिए आपका मार्गदर्शन",
        "voice_playing": "मार्गदर्शन जारी है...",
        "controls": {
          "next": "अगला",
          "back": "पीछे",
          "finish": "चलो शुरू करें",
          "play_voice": "ध्वनि मार्गदर्शन सुनें"
        },
        "slides": {
          "welcome": {
            "title": "प्राचीन परंपरा, आधुनिक तकनीक",
            "text": "3i Onetra प्राचीन परंपराओं और आधुनिक तकनीक के बीच की दूरी को पाटता है, यह सुनिश्चित करता है कि आपकी आध्यात्मिक यात्रा सुगम और पारदर्शी हो।",
            "speech": "3i Onetra में आपका स्वागत है। हम आपकी आध्यात्मिक यात्रा के लिए प्राचीन परंपराओं को आधुनिक तकनीक के साथ जोड़ते हैं।"
          },
          "devotee": {
            "title": "पवित्र का अन्वेषण करें",
            "text": "विभिन्न प्रकार की पूजा खोजें, तुरंत अनुष्ठान बुक करें, और अपने व्यक्तिगत समारोह की हाई-डेफिनिशन रिकॉर्डिंग प्राप्त करें।",
            "speech": "एक भक्त के रूप में, आप पवित्र अनुष्ठानों की खोज कर सकते हैं, उन्हें तुरंत बुक कर सकते हैं और कहीं से भी अपनी पूजा की रिकॉर्डिंग देख सकते हैं।"
          },
          "partner": {
            "title": "दिव्यता का सशक्तीकरण",
            "text": "अपने शेड्यूल प्रबंधित करें, हमारी GPS-सत्यापित चेकलिस्ट का उपयोग करें, और केवल एक क्लिक के साथ प्रत्येक अनुष्ठान के वीडियो साक्ष्य सहेजें।",
            "speech": "हमारे सहयोगियों और पंडितों के लिए, हम आपकी दिव्यता को आसानी से दस्तावेज करने के लिए शेड्यूल प्रबंधन और GPS चेकलिस्ट प्रदान करते हैं।"
          }
        }
      }
    }
  },
  mr: {
    translation: {
      "common": {
        "language": "भाषा",
        "profile": "प्रोफाइल",
        "logout": "लॉगआउट",
        "save": "सेव्ह",
        "ok": "ठीक",
        "success": "यशस्वी",
        "error": "त्रुटी",
        "dashboard": "डॅशबोर्ड",
        "transactions": "व्यवहार",
        "partner": "भागीदार",
        "devotee": "भक्त",
        "date": "तारीख",
        "time": "वेळ",
        "guide": "मार्गदर्शिका"
      },
      "language_modal": {
        "title": "भाषा निवडा",
        "english": "English",
        "hindi": "हिन्दी",
        "marathi": "मराठी"
      },
      "home": {
        "headline": "डिजिटल सॅन्क्चुरी",
        "subtitle": "पूजा व्यवस्थापन करा, प्रक्रियेचा मागोवा घ्या आणि आध्यात्मिक अनुभव सहज बनवा.",
        "login": "लॉगिन करा",
        "signup": "साइन अप करा"
      },
      "role": {
        "step": "स्टेप 1 / 2",
        "title": "तुमची भूमिका निवडा",
        "subtitle": "आज तुम्ही 3i Onetra कसा वापरणार आहात ते निवडा.",
        "partner_title": "भागीदार",
        "partner_desc": "मंदिर मालक, ॲडमिन किंवा पंडित म्हणून लॉगिन करा.",
        "user_title": "भक्त",
        "user_desc": "भक्त म्हणून लॉगिन करा आणि पूजा बुक/पहा."
      },
      "auth": {
        "step": "स्टेप 2 / 2",
        "welcome_back": "पुन्हा स्वागत आहे",
        "create_account": "नवीन खाते तयार करा",
        "login_portal": "तुमच्या {{role}} पोर्टलमध्ये लॉगिन करा.",
        "signup_portal": "नवीन {{role}} म्हणून साइन अप करा.",
        "name": "पूर्ण नाव",
        "email": "ईमेल किंवा फोन",
        "password": "पासवर्ड",
        "confirm_password": "पासवर्ड पुष्टी करा",
        "forgot_password": "पासवर्ड विसरलात?",
        "login_as": "{{role}} म्हणून लॉगिन",
        "signup_as": "{{role}} म्हणून साइन अप",
        "placeholder_name": "तुमचे नाव टाका",
        "placeholder_email": "name@example.com",
        "placeholder_password": "••••••••",
        "error_required": "कृपया सर्व आवश्यक फील्ड भरा.",
        "error_short_password": "पासवर्ड किमान 6 अक्षरांचा असावा.",
        "error_password_mismatch": "पासवर्ड जुळत नाहीत.",
        "error_network": "नेटवर्क त्रुटी. कृपया पुन्हा प्रयत्न करा."
      },
      "owner_dashboard": {
        "welcome_back": "पुन्हा स्वागत आहे,",
        "today_pujas": "आजच्या पूजा",
        "pending_actions": "प्रलंबित कृती",
        "active_queue": "सक्रिय रांग"
      },
      "customer_dashboard": {
        "pranam": "प्रणाम,",
        "total_bookings": "एकूण बुकिंग",
        "current_pujas": "चालू पूजा",
        "list_of_pujas": "पूजांची यादी",
        "no_pujas_title": "{{tab}} पूजा नाहीत",
        "no_pujas_desc": "सध्या तुमच्या कोणत्याही {{tab}} पूजा नाहीत.",
        "tabs": {
          "All": "सर्व",
          "Upcoming": "आगामी",
          "Urgent": "तातडीचे",
          "Delayed": "उशीर",
          "Current": "चालू",
          "Completed": "पूर्ण"
        }
      },
      "create_puja": {
        "title": "नवीन पूजा बुक करा",
        "headline": "पूजा तपशील भरा",
        "subtitle": "खालील माहिती भरून पूजा शेड्यूल करा आणि पंडित नियुक्त करा.",
        "puja_type": "पूजा प्रकार / नाव",
        "puja_type_placeholder": "उदा. सत्यनारायण पूजा, गृह प्रवेश",
        "sankalp": "संकल्प (उद्देश)",
        "sankalp_placeholder": "तुमचा संकल्प येथे लिहा...",
        "gotra": "गोत्र",
        "nakshatra": "नक्षत्र",
        "birthday": "जन्मतारीख (संकल्पासाठी)",
        "book_btn": "पूजा बुक करा"
      },
      "order_details": {
        "order_num": "ऑर्डर",
        "unassigned": "नियुक्त नाही",
        "puja_details": "पूजा तपशील",
        "devotee_details": "भक्त तपशील",
        "labels": {
          "assigned_pandit": "नियुक्त पंडित",
          "puja_selected": "निवडलेली पूजा",
          "expected_duration": "अंदाजे कालावधी",
          "location_mode": "स्थान/मोड",
          "your_sankalp": "तुमचा संकल्प",
          "customer_name": "ग्राहक नाव",
          "gotra": "गोत्र",
          "nakshatra": "नक्षत्र",
          "birthday": "जन्मतारीख",
          "sankalp_label": "संकल्प (उद्देश)"
        },
        "steps": {
          "avahan": "आवाहन",
          "sankalp": "संकल्प",
          "havan": "हवन",
          "aarti": "आरती",
          "prasad": "प्रसाद"
        },
        "permission_denied": "व्हिडिओ अपलोड करण्यासाठी मीडिया ऍक्सेस मंजूर करा.",
        "uploaded_title": "अपलोड केले",
        "uploaded_success": "{{step}} व्हिडिओ यशस्वीरित्या अपलोड झाला.",
        "upload_failed": "अपलोड अयशस्वी",
        "recordings_title": "पूजा रेकॉर्डिंग",
        "watch_btn": "पहा",
        "pending": "प्रलंबित",
        "documentation_title": "पूजा डॉक्युमेंटेशन",
        "documentation_subtitle": "प्रत्येक चरणासाठी व्हिडिओ पुरावा अपलोड करा",
        "status_uploaded": "अपलोड केले",
        "reupload_btn": "पुन्हा अपलोड करा",
        "upload_btn": "अपलोड"
      },
      "profile": {
        "update_success": "प्रोफाइल यशस्वीरित्या अपडेट झाले!",
        "update_error": "प्रोफाइल अपडेट करण्यात अयशस्वी.",
        "details_section": "तपशील विभाग",
        "display_name": "डिस्प्ले नाव",
        "phone_number": "फोन नंबर",
        "experience": "अनुभवची वर्षे",
        "basic_info": "मूलभूत माहिती",
        "full_name": "पूर्ण नाव",
        "astrological_section": "ज्योतिष आणि विधी तपशील",
        "gotra": "गोत्र",
        "nakshatra": "नक्षत्र",
        "birthday": "जन्मतारीख",
        "generic_sankalp": "सामान्य संकल्प",
        "sankalp_placeholder": "तुमच्या पूजांसाठी डीफॉल्ट संकल्प"
      },
      "checklist": {
        "title": "पूजन विधी",
        "gps_verified": "लाईव्हनेस: पडताळलेले",
        "gps_checking": "GPS तपासत आहे...",
        "completed": "पूर्ण",
        "record_btn": "व्हिडिओ रेकॉर्ड करा",
        "steps": {
          "kalash": { "title": "कलश स्थापना", "desc": "पाणी, आंब्याची पाने आणि नारळाने कलश स्थापित करा." },
          "gauri": { "title": "गौरी गणेश पूजन", "desc": "हळद, कुंकू आणि फुलांनी गौरी-गणेशाचे आवाहन करा." },
          "navgraha": { "title": "नवग्रह शांती", "desc": "नऊ ग्रहांच्या शांतीसाठी मंत्रोच्चार आणि आहुती द्या." },
          "aarti": { "title": "मुख्य आरती", "desc": "कापूर आणि दिवा लावून आरती संपन्न करा." }
        }
      },
      "transactions": {
        "title": "व्यवहार",
        "order_status": "ऑर्डर स्थिती",
        "tabs": {
          "all": "सर्व",
          "pending": "प्रलंबित",
          "paid": "भरलेले"
        }
      },
      "setup_guide": {
        "title": "3i Onetra मध्ये आपले स्वागत आहे",
        "description": "डिजिटल अभयारण्य मार्गदर्शिका",
        "voice_playing": "मार्गदर्शन सुरू आहे...",
        "controls": {
          "next": "पुढील",
          "back": "मागे",
          "finish": "चला सुरू करूया",
          "play_voice": "ध्वनी मार्गदर्शन ऐका"
        },
        "slides": {
          "welcome": {
            "title": "प्राचीन परंपरा, आधुनिक तंत्रज्ञान",
            "text": "3i Onetra प्राचीन परंपरा आणि आधुनिक तंत्रज्ञान यातील अंतर मिटवते, तुमची आध्यात्मिक यात्रा सोपी आणि पारदर्शक करते.",
            "speech": "3i Onetra मध्ये आपले स्वागत आहे. आम्ही तुमच्या आध्यात्मिक प्रवासासाठी प्राचीन परंपरा आणि आधुनिक तंत्रज्ञानाची सांगड घालतो."
          },
          "devotee": {
            "title": "पवित्राचा शोध घ्या",
            "text": "विविध प्रकारच्या पूजा शोधा, तात्काळ विधी बुक करा आणि तुमच्या वैयक्तिक समारंभाचे हाय-डेफिनिशन रेकॉर्डिंग मिळवा.",
            "speech": "एक भक्त म्हणून, तुम्ही पवित्र विधी शोधू शकता, त्वरित बुक करू शकता आणि कोठूनही तुमच्या पूजा रेकॉर्डिंग पाहू शकता."
          },
          "partner": {
            "title": "दिव्यतेचे सक्षमीकरण",
            "text": "तुमचे वेळापत्रक व्यवस्थापित करा, आमची GPS-सत्यापित चेकलिस्ट वापरा आणि एका क्लिकवर प्रत्येक विधीचे व्हिडिओ पुरावे जतन करा.",
            "speech": "आमच्या भागीदारांसाठी आणि पंडितांसाठी, आम्ही तुमची दिव्यता सहजपणे दस्तऐवजीकरण करण्यासाठी वेळापत्रक व्यवस्थापन आणि GPS चेकलिस्ट ऑफर करतो."
          }
        }
      }
    }
  }
};

const LANGUAGE_KEY = 'user-language';

const languageDetector = {
  type: 'languageDetector',
  async: true,
  detect: async (callback) => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
      callback(savedLanguage || 'en');
    } catch {
      callback('en');
    }
  },
  init: () => {},
  cacheUserLanguage: async (lng) => {
    try { await AsyncStorage.setItem(LANGUAGE_KEY, lng); } catch {}
  }
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    compatibilityJSON: 'v3',
  });

export default i18n;
