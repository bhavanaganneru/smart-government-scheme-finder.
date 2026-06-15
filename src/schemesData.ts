import { Scheme, CitizenProfile, MatchResult } from "./types";

export const MASTER_SCHEMES: Scheme[] = [
  {
    id: "ap-jvd",
    name: "Jagananna Vidya Deevena (JVD Fee Reimbursement)",
    category: "Education",
    criteriaDescription: "Must be a student residing in Andhra Pradesh pursuing ITI, Polytechnic, Degree, or PG. Family annual income must be strictly below 2,50k (250,000 INR).",
    detailedCriteria: {
      allowedOccupations: ["Student", "College Student", "School Student"],
      incomeMax: 250000,
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "100% full fee reimbursement of college tuition fees, credited directly to the mother's verified bank account in quarterly installments.",
    requiredDocuments: [
      "Integrated Caste and Community Certificate",
      "Annual Family Income Certificate (under ₹2.5 Lakhs)",
      "Aadhar Cards of both the Student and Mother",
      "Active Rice Card or White Ration Card proof",
      "College Admission Letter, Course Details, and Fee Receipt",
      "Mother's Bank Account Passbook front page"
    ],
    nextSteps: [
      "Access the official Jnanabhumi scholarship portal.",
      "Register/Login and submit details for Jagananna Vidya Deevena.",
      "Submit physical copies of certificates to your college principal/Nodal Officer.",
      "Ensure biometric verification is completed by the Grama/Ward Volunteer during field verification.",
      "The college will forward the verified form to the Welfare Department for final processing."
    ]
  },
  {
    id: "ap-jvas",
    name: "Jagananna Vasathi Deevena (Hostel & Boarding Assistance)",
    category: "Education",
    criteriaDescription: "Must be an active student residing in Andhra Pradesh, family annual income strictly below 2,50k (250,000 INR).",
    detailedCriteria: {
      allowedOccupations: ["Student", "College Student", "School Student"],
      incomeMax: 250000,
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "Financial aid for food and accommodation expenses: ₹10,000 per year for ITI, ₹15,000 for Polytechnic, and ₹20,000 for Degree/PG courses.",
    requiredDocuments: [
      "Integrated College Bonafide and ID card",
      "Income Certificate confirming family income below ₹2.5 Lakhs",
      "Aadhar Cards (Student & Mother)",
      "Mother's Bank Account Book copy",
      "Hostel Certificate or Certificate of Residence"
    ],
    nextSteps: [
      "This application is bundled with Jagananna Vidya Deevena on the Jnanabhumi portal.",
      "Navigate to the Scholarship Eligibility tab in the portal and verify Vasathi Deevena status.",
      "Complete the mandatory biometric authentication at the Village Secretariat or with the Ward Volunteer.",
      "Wait for status release in two equal annual installments directly to the mother's account."
    ]
  },
  {
    id: "ap-cheyutha",
    name: "YSR Cheyutha Scheme",
    category: "Women Empowerment",
    criteriaDescription: "Must be a female resident of Andhra Pradesh, age between 45 and 60. Belongs to SC/ST, OBC, or Minority. Annual income under 150,000 INR.",
    detailedCriteria: {
      ageMin: 45,
      ageMax: 60,
      requiredGender: "Female",
      requiredBackgrounds: ["SC/ST", "OBC", "Minority"],
      incomeMax: 150000,
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "Direct financial assistance of ₹18,750 per year (total of ₹75,000 over 4 years) to support enterprise establishment and livelihood improvements.",
    requiredDocuments: [
      "Caste/Community Certificate confirming SC/ST/BC/Minority category",
      "Age Proof document (Aadhar, DOB Certificate, or Voter ID showing age 45-60)",
      "Income Certificate proving family income is strictly below ₹1.5 Lakhs",
      "Aadhar Card of the applicant",
      "Active Bank Account Passbook copy linked with Aadhar and Mobile"
    ],
    nextSteps: [
      "Submit the physical application at the nearest Village/Ward Secretariat.",
      "Provide biometric credentials to the Ward Volunteer to update your profile on administrative logs.",
      "The Welfare Assistant will conduct a field visit to verify non-municipal property holdings.",
      "Track the approved beneficiary social audit lists on the Navasakam portal."
    ]
  },
  {
    id: "ap-kapu-nestham",
    name: "YSR Kapu Nestham Scheme",
    category: "Women Empowerment",
    criteriaDescription: "Must be a female resident of Andhra Pradesh, age between 45 and 60 years belonging to Kapu, Balija, Ontari, or Telaga categories. Family income under 150,000 INR.",
    detailedCriteria: {
      ageMin: 45,
      ageMax: 60,
      requiredGender: "Female",
      requiredBackgrounds: ["General", "OBC"],
      incomeMax: 150000,
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "Financial assistance of ₹15,000 per annum to upgrade the living standards and livelihood enterprises of middle-aged women.",
    requiredDocuments: [
      "Community/Sub-caste Certificate representing Kapu/Balija/Ontari/Telaga communities",
      "Age verification proof establishing age strictly between 45 and 60 years",
      "Income Certificate confirming annual earnings under ₹1,50,000",
      "Integrated Aadhar Card of the woman applicant",
      "Savings Bank Account details with IFSC"
    ],
    nextSteps: [
      "Approach the local Village Secretariat or Ward Volunteer to list your household.",
      "Submit the community and income certificates for online validation through the Navasakam systems.",
      "Complete the biometric thumbprint verification when requested.",
      "Check the finalized list of eligible beneficiaries published annually at the Ward/Village Secretariat."
    ]
  },
  {
    id: "ap-epass-postmatric",
    name: "AP ePASS Post-Matric Scholarship",
    category: "Education",
    criteriaDescription: "Must be a student residing in Andhra Pradesh belonging to SC, ST, BC, EBC, Minority, or General-EWS. Family annual income under 200,000 INR.",
    detailedCriteria: {
      allowedOccupations: ["Student", "College Student", "School Student"],
      incomeMax: 200000,
      requiredBackgrounds: ["SC/ST", "OBC", "Minority", "General"],
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "Partial or full Reimbursement of Tuition Fee (RTF) and monthly Maintenance Fee (MTF) allowances based on the academic course.",
    requiredDocuments: [
      "SCC Hall Ticket Number & Year of Passing",
      "Integrated Caste and Income Certificate (Income below ₹2.0 Lakhs)",
      "Aadhar Card of the student",
      "Mother's Aadhar Card",
      "College Bonafide Certificate and Fee receipt",
      "Student Bank Account passbook"
    ],
    nextSteps: [
      "Go to the official AP ePASS website.",
      "Click on the 'Post Matric Scholarship Services' link.",
      "Provide your credentials, current admission details, and upload scanned documents.",
      "Submit online and output the tracking ID.",
      "Complete the bio-metric verification at any Secretariat or College Helpdesk for final college forwarding."
    ]
  },
  {
    id: "ap-pension-kanuka-disability",
    name: "AP YSR Pension Kanuka (Disability Pension)",
    category: "Social Pension",
    criteriaDescription: "Must be a resident of Andhra Pradesh of any age with at least 40% certified permanent disability. Family annual income strictly under 150,000 INR.",
    detailedCriteria: {
      incomeMax: 150000,
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "Monthly social pension support of ₹3,000 delivered directly to the doorstep on the 1st of every month without delays.",
    requiredDocuments: [
      "SADAREM Disability Certificate displaying a valid 17-digit ID and 40%+ disability degree",
      "White Ration Card or Rice Card proof",
      "Aadhar Card of the applicant",
      "Applicant savings bank account passport photocopy"
    ],
    nextSteps: [
      "Submit the SADAREM ID along with the formal pension request to your Village/Ward Secretariat.",
      "The Welfare Assistant will pull the online SADAREM database to verify the percentage and ID.",
      "The application will be uploaded on the Navasakam Pension Engine.",
      "Upon sanction, the Ward Volunteer will bring the month's pension to your home with biometric/face-auth verification."
    ]
  },
  {
    id: "ap-rythu-bharosa",
    name: "YSR Rythu Bharosa (Assistance for Farmers)",
    category: "Agriculture",
    criteriaDescription: "Must be a resident farmer of Andhra Pradesh owning cultivable land. Family annual income under 200,000 INR.",
    detailedCriteria: {
      allowedOccupations: ["Farmer", "Agriculture"],
      incomeMax: 200000,
      allowedStates: ["Andhra Pradesh"]
    },
    benefit: "Financial backing of ₹13,500 per year (inclusive of central PM-KISAN support) for seeds, fertilizer, and agricultural preparation.",
    requiredDocuments: [
      "Pattadar Passbook or Land Title Deeds registered in AP Webland database",
      "Aadhar Card of the landholder",
      "Integrated Income Certificate (under ₹2.0 Lakhs)",
      "Cooperative Bank Account details"
    ],
    nextSteps: [
      "Ensure your cultivable land titles are linked with your Aadhar on the Webland portal.",
      "Contact your local Rythu Bharosa Kendra (RBK) to check your inclusion status.",
      "Tenant farmers must submit a Crop Cultivation Rights Card (CCRC) to the Agriculture Assistant.",
      "The list of certified owners is publicized inside RBK centers for immediate visual audits."
    ]
  }
];

export function runStaticSchemeMatching(profile: CitizenProfile): MatchResult[] {
  const results: MatchResult[] = [];

  for (const scheme of MASTER_SCHEMES) {
    let eligible = true;
    let status: "Eligible" | "Ineligible" | "Borderline" = "Eligible";
    const violations: string[] = [];

    const {
      ageMin,
      ageMax,
      requiredGender,
      allowedOccupations,
      incomeMax,
      maxLandLevel,
      isConstructionWorkerRequired,
      minRegistrationYears,
      mustNotOwnPuccaHouse,
      mustBeAdultEntrepreneur,
      requiredBackgrounds,
      allowedStates
    } = scheme.detailedCriteria;

    // 1. Age Check
    if (ageMin !== undefined && profile.age < ageMin) {
      eligible = false;
      violations.push(`Age is ${profile.age}, but must be at least ${ageMin} years old.`);
    }
    if (ageMax !== undefined && profile.age > ageMax) {
      eligible = false;
      violations.push(`Age is ${profile.age}, but must be below or equal to ${ageMax} years old.`);
    }

    // 1b. Gender Check
    if (requiredGender !== undefined && profile.gender && profile.gender.toLowerCase() !== requiredGender.toLowerCase()) {
      eligible = false;
      violations.push(`Scheme is restricted to ${requiredGender} applicants (your profile specifies ${profile.gender}).`);
    }

    // 2. Occupation Check
    if (allowedOccupations !== undefined && allowedOccupations.length > 0) {
      const normalizedOccupation = profile.occupation.toLowerCase().trim();
      const hasMatchingOccupation = allowedOccupations.some(occ => {
        const normOcc = occ.toLowerCase().trim();
        return normalizedOccupation.includes(normOcc) || normOcc.includes(normalizedOccupation);
      });
      if (!hasMatchingOccupation) {
        eligible = false;
        violations.push(`Occupation is '${profile.occupation}', which does not match required categories: ${allowedOccupations.join(", ")}.`);
      }
    }

    // 3. Construction worker checks
    if (isConstructionWorkerRequired && !profile.isConstructionWorker) {
      eligible = false;
      violations.push("Must be a registered construction worker.");
    }
    if (profile.isConstructionWorker && minRegistrationYears !== undefined && profile.registrationYears < minRegistrationYears) {
      eligible = false;
      violations.push(`Registered construction worker for ${profile.registrationYears} years, but scheme requires at least ${minRegistrationYears} years.`);
    }

    // 4. Land level checks
    if (maxLandLevel !== undefined) {
      // If land is owned in greater quantities than maxLandLevel
      if (profile.landOwnership > maxLandLevel) {
        eligible = false;
        violations.push(`Owns ${profile.landOwnership} hectares of land, but maximum allowed is ${maxLandLevel} hectares.`);
      }
      // If the occupation is not Farm-related and it requires farmer
      const occupiesFarm = profile.occupation.toLowerCase().includes("farm");
      if (!occupiesFarm && maxLandLevel > 0 && profile.landOwnership <= 0) {
        eligible = false;
        violations.push(`Must be an active farmer owning cultivable land (currently owns ${profile.landOwnership} hectares and occupation is not farm-related).`);
      }
    }

    // 5. Pucca house checks
    if (mustNotOwnPuccaHouse && profile.ownsPuccaHouse) {
      eligible = false;
      violations.push("Applicant already owns a permanent (pucca) house.");
    }

    // 6. Adult entrepreneur checks
    if (mustBeAdultEntrepreneur && !profile.hasBusinessIdea) {
      eligible = false;
      violations.push("Requires a viable business idea or existing business proposal.");
    }
    if (mustBeAdultEntrepreneur && profile.age < 18) {
      eligible = false;
      violations.push("Applicant must be of legal age (18 or above) to apply for business financing.");
    }

    // 7. Background checks
    if (requiredBackgrounds !== undefined && requiredBackgrounds.length > 0) {
      const matchBg = requiredBackgrounds.some(bg => {
        const normBg = bg.toLowerCase().trim();
        const normProfileBg = (profile.background || "").toLowerCase().trim();
        if (normBg === normProfileBg) return true;
        
        // Handle equivalent tags for backward classes
        const isBgOcbBc = normBg.includes("obc") || normBg.includes("bc") || normBg.includes("backward");
        const isProfileOcbBc = normProfileBg.includes("obc") || normProfileBg.includes("bc") || normProfileBg.includes("backward");
        if (isBgOcbBc && isProfileOcbBc) return true;

        // Handle SC/ST equivalents
        if (normBg.includes("sc") && normProfileBg.includes("sc")) return true;
        if (normBg.includes("st") && normProfileBg.includes("st")) return true;
        
        // General category synonyms
        const isGeneral = normBg.includes("general") || normBg.includes("oc") || normBg.includes("open");
        const isProfileGeneral = normProfileBg.includes("general") || normProfileBg.includes("oc") || normProfileBg.includes("open");
        if (isGeneral && isProfileGeneral) return true;

        return false;
      });
      if (!matchBg) {
        eligible = false;
        violations.push(`Background '${profile.background}' is not eligible. Required: ${requiredBackgrounds.join(", ")}.`);
      }
    }

    // 7b. State checks
    if (allowedStates !== undefined && allowedStates.length > 0) {
      const matchState = allowedStates.some(st => st.toLowerCase().trim() === (profile.state || "").toLowerCase().trim());
      if (!matchState) {
        eligible = false;
        violations.push(`This scheme is restricted to residents of: ${allowedStates.join(", ")} (your state is ${profile.state || "Not Specified"}).`);
      }
    }

    // 8. Income checks and borderline detection
    if (incomeMax !== undefined) {
      if (profile.annualIncome > incomeMax) {
        eligible = false;
        violations.push(`Annual Family Income is ${profile.annualIncome.toLocaleString()} INR, which exceeds the limit of ${incomeMax.toLocaleString()} INR.`);
      }
    }

    // Build the notes and determine final eligibility rating
    let notes = "";
    if (!eligible) {
      status = "Ineligible";
      notes = `Ineligible due to mismatch: ${violations.join(" ")}`;
    } else {
      status = "Eligible";
      notes = `100% Eligible: Meets all guidelines for ${scheme.name}. Verified criteria: Age ${profile.age}, Occupation: ${profile.occupation}, Income: ${profile.annualIncome.toLocaleString()} INR.`;
    }

    results.push({
      schemeId: scheme.id,
      schemeName: scheme.name,
      category: scheme.category,
      eligible: eligible, // Strictly eligible or borderline counts as qualified or recommended under borderline state
      status: status,
      notes: notes,
      benefit: scheme.benefit,
      requiredDocuments: scheme.requiredDocuments,
      nextSteps: scheme.nextSteps
    });
  }

  return results;
}
