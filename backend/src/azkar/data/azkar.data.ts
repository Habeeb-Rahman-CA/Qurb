import { AzkarPeriod } from '../../../generated/prisma/enums';

export interface AzkarItem {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  reference?: string;
  repetitions: number;
}

export const AZKAR: Record<AzkarPeriod, AzkarItem[]> = {
  MORNING: [
    {
      id: 'morning-1',
      arabic:
        'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...',
      transliteration:
        "A'oodhu billaahi minash-Shaytaanir-rajeem. Allaahu laa 'ilaaha 'illaa Huwal-Hayyul-Qayyoom...",
      translation:
        'Ayat al-Kursi (2:255) — whoever recites it in the morning is protected until evening.',
      reference: 'Al-Baqarah 2:255',
      repetitions: 1,
    },
    {
      id: 'morning-2',
      arabic:
        'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      transliteration:
        "Bismillaahi-lladhee laa yadurru ma'as-mihi shay'un fil-'ardi wa laa fis-samaa'i wa Huwas-Samee'ul-'Aleem",
      translation:
        'In the Name of Allah with whose Name nothing is harmed on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.',
      reference: 'Abu Dawud, Tirmidhi',
      repetitions: 3,
    },
    {
      id: 'morning-3',
      arabic:
        'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ...',
      transliteration:
        "Asbahnaa 'alaa fitratil-'Islaami, wa 'alaa kalimatil-'ikhlaas...",
      translation:
        'We rise upon the fitrah of Islam, the word of pure faith, and the religion of our Prophet Muhammad ﷺ.',
      reference: 'Ahmad',
      repetitions: 1,
    },
    {
      id: 'morning-4',
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      transliteration: "SubhaanAllaahi wa bihamdih",
      translation: 'Glory is to Allah and praise is to Him.',
      reference: 'Muslim',
      repetitions: 100,
    },
  ],
  EVENING: [
    {
      id: 'evening-1',
      arabic:
        'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ...',
      transliteration:
        "Amsaynaa wa amsal-mulku lillaahi, wal-hamdu lillaah...",
      translation:
        'We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is due to Allah.',
      reference: 'Muslim',
      repetitions: 1,
    },
    {
      id: 'evening-2',
      arabic:
        'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
      transliteration:
        "Allaahumma bika amsaynaa wa bika asbahnaa, wa bika nahyaa wa bika namoot, wa 'ilaykal-maseer",
      translation:
        'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the return.',
      reference: 'Tirmidhi',
      repetitions: 1,
    },
    {
      id: 'evening-3',
      arabic:
        'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      transliteration:
        "A'oodhu bikalimaatil-laahit-taammaati min sharri maa khalaq",
      translation:
        'I take refuge in the perfect words of Allah from the evil of what He has created.',
      reference: 'Muslim',
      repetitions: 3,
    },
  ],
};
