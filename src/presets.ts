import { CitizenProfile } from "./types";

export interface PresetProfile {
  name: string;
  description: string;
  icon: string;
  profile: CitizenProfile;
}

export const PRESET_CITIZENS: PresetProfile[] = [
  {
    name: "Amani G. (AP Student)",
    description: "21yo college student from Guntur, AP, with ₹1.8 Lakhs annual family income. Qualifies for Jagananna Vidya Deevena fee waiver and Vasathi Deevena lodging support.",
    icon: "GraduationCap",
    profile: {
      age: 21,
      gender: "Female",
      occupation: "College Student",
      annualIncome: 180000,
      landOwnership: 0,
      background: "OBC",
      state: "Andhra Pradesh",
      isConstructionWorker: false,
      registrationYears: 0,
      ownsPuccaHouse: false,
      hasBusinessIdea: false,
    }
  },
  {
    name: "Srinivasa Rao (AP Farmer)",
    description: "48yo dryland farmer from Nellore, AP, with 1.5 hectares of land and ₹1.2 Lakhs family income. Qualifies for ₹13,500 annual support under YSR Rythu Bharosa.",
    icon: "Sprout",
    profile: {
      age: 48,
      gender: "Male",
      occupation: "Farmer",
      annualIncome: 120000,
      landOwnership: 1.5,
      background: "General",
      state: "Andhra Pradesh",
      isConstructionWorker: false,
      registrationYears: 0,
      ownsPuccaHouse: true,
      hasBusinessIdea: false,
    }
  },
  {
    name: "Lakshmi Devi (AP Weaver)",
    description: "52yo female artisan from Dharmavaram, AP, SC community, with ₹95,000 annual family income. Qualifies for ₹18,750 yearly grant under YSR Cheyutha.",
    icon: "Briefcase",
    profile: {
      age: 52,
      gender: "Female",
      occupation: "Self-Employed",
      annualIncome: 95000,
      landOwnership: 0,
      background: "SC/ST",
      state: "Andhra Pradesh",
      isConstructionWorker: false,
      registrationYears: 0,
      ownsPuccaHouse: true,
      hasBusinessIdea: true,
    }
  },
  {
    name: "K. Anuradha (Kapu Community)",
    description: "49yo home-maker from Vijayawada, AP, Kapu community, with ₹1.1 Lakhs annual income. Qualifies for ₹15,000 annual relief under YSR Kapu Nestham.",
    icon: "Heart",
    profile: {
      age: 49,
      gender: "Female",
      occupation: "Self-Employed",
      annualIncome: 110000,
      landOwnership: 0,
      background: "General",
      state: "Andhra Pradesh",
      isConstructionWorker: false,
      registrationYears: 0,
      ownsPuccaHouse: false,
      hasBusinessIdea: false,
    }
  },
  {
    name: "Kalyan Kumar (Disabled Pension)",
    description: "26yo youth with 50% permanent physical disability, living in Visakhapatnam, AP, with ₹80,000 household income. Qualifies for YSR Pension Kanuka.",
    icon: "HeartHandshake",
    profile: {
      age: 26,
      gender: "Male",
      occupation: "Unemployed",
      annualIncome: 80000,
      landOwnership: 0,
      background: "SC/ST",
      state: "Andhra Pradesh",
      isConstructionWorker: false,
      registrationYears: 0,
      ownsPuccaHouse: false,
      hasBusinessIdea: false,
    }
  }
];
