// Bangladesh divisions -> districts (static). Upazila is typed by the user (with datalist hints for common ones).
export const BD = {
  "ঢাকা|Dhaka": ["ঢাকা|Dhaka", "গাজীপুর|Gazipur", "নারায়ণগঞ্জ|Narayanganj", "নরসিংদী|Narsingdi", "মানিকগঞ্জ|Manikganj", "মুন্সীগঞ্জ|Munshiganj", "কিশোরগঞ্জ|Kishoreganj", "টাঙ্গাইল|Tangail", "ফরিদপুর|Faridpur", "গোপালগঞ্জ|Gopalganj", "মাদারীপুর|Madaripur", "রাজবাড়ী|Rajbari", "শরীয়তপুর|Shariatpur"],
  "চট্টগ্রাম|Chattogram": ["চট্টগ্রাম|Chattogram", "কক্সবাজার|Cox's Bazar", "কুমিল্লা|Cumilla", "ফেনী|Feni", "ব্রাহ্মণবাড়িয়া|Brahmanbaria", "রাঙ্গামাটি|Rangamati", "নোয়াখালী|Noakhali", "চাঁদপুর|Chandpur", "লক্ষ্মীপুর|Lakshmipur", "খাগড়াছড়ি|Khagrachhari", "বান্দরবান|Bandarban"],
  "রাজশাহী|Rajshahi": ["রাজশাহী|Rajshahi", "বগুড়া|Bogura", "পাবনা|Pabna", "সিরাজগঞ্জ|Sirajganj", "নাটোর|Natore", "জয়পুরহাট|Joypurhat", "চাঁপাইনবাবগঞ্জ|Chapainawabganj", "নওগাঁ|Naogaon"],
  "খুলনা|Khulna": ["খুলনা|Khulna", "যশোর|Jashore", "সাতক্ষীরা|Satkhira", "বাগেরহাট|Bagerhat", "কুষ্টিয়া|Kushtia", "চুয়াডাঙ্গা|Chuadanga", "মেহেরপুর|Meherpur", "নড়াইল|Narail", "মাগুরা|Magura", "ঝিনাইদহ|Jhenaidah"],
  "বরিশাল|Barishal": ["বরিশাল|Barishal", "ভোলা|Bhola", "পটুয়াখালী|Patuakhali", "পিরোজপুর|Pirojpur", "ঝালকাঠি|Jhalokati", "বরগুনা|Barguna"],
  "সিলেট|Sylhet": ["সিলেট|Sylhet", "মৌলভীবাজার|Moulvibazar", "হবিগঞ্জ|Habiganj", "সুনামগঞ্জ|Sunamganj"],
  "রংপুর|Rangpur": ["রংপুর|Rangpur", "দিনাজপুর|Dinajpur", "গাইবান্ধা|Gaibandha", "কুড়িগ্রাম|Kurigram", "লালমনিরহাট|Lalmonirhat", "নীলফামারী|Nilphamari", "পঞ্চগড়|Panchagarh", "ঠাকুরগাঁও|Thakurgaon"],
  "ময়মনসিংহ|Mymensingh": ["ময়মনসিংহ|Mymensingh", "জামালপুর|Jamalpur", "নেত্রকোনা|Netrokona", "শেরপুর|Sherpur"],
};
// Values stored on the server are the English names; labels follow the UI language.
const split = (s) => { const [bn, en] = s.split("|"); return { bn, en }; };
export const divisions = () => Object.keys(BD).map(split);
export const districtsOf = (divisionEn) => {
  const key = Object.keys(BD).find((k) => split(k).en === divisionEn);
  return key ? BD[key].map(split) : [];
};
