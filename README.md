# AfterAir

### The headlines fade. The exposure remains.

**An occupational respiratory exposure documentation and education platform for agricultural workers.**

[![Live Website](https://img.shields.io/badge/Live%20Website-AfterAir-00897B)](https://after-air.vercel.app/)
![Status](https://img.shields.io/badge/Status-Deployed-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![React](https://img.shields.io/badge/React-20232A)
![Hackathon](https://img.shields.io/badge/Blind%20Spot-2026-orange)

**Live Application:** https://after-air.vercel.app/

**Hackathon Theme:** After the Headlines

---

## Overview

AfterAir is a free, browser-based occupational respiratory health documentation and education platform designed for agricultural workers exposed to organic dust, mould, grain, hay, birds and livestock.

Agricultural respiratory hazards do not disappear when public attention moves elsewhere. Workers may continue experiencing repeated exposures for years without maintaining a structured record of their working conditions, symptoms or exposure history.

AfterAir helps bridge this information gap by allowing workers to document their occupational exposures, maintain a symptom journal, explore prevention guidance and generate a structured handover report for healthcare professionals.

The platform transforms fragmented personal observations into organized, accessible records that workers can carry into clinical conversations.

---

## The Problem

Agricultural workers may encounter respiratory hazards during routine activities such as:

- Handling hay, straw and stored grain.
- Cleaning animal shelters and agricultural buildings.
- Working around birds, feathers and droppings.
- Handling mould-contaminated organic materials.
- Performing dusty tasks in poorly ventilated environments.
- Working with livestock and agricultural organic matter.

Repeated exposure to certain organic antigens can contribute to hypersensitivity pneumonitis, an inflammatory lung condition that may lead to pulmonary fibrosis in some individuals.

However, documenting occupational exposure is not always straightforward.

### The Information Gap

- Exposure occurs repeatedly rather than as a single identifiable event.
- Workers may struggle to reconstruct months or years of occupational history.
- Symptoms and workplace activities are often recorded separately, if at all.
- Clinical appointments may provide limited time to discuss detailed occupational histories.
- Prevention guidance may not adequately account for financial and workplace constraints.

AfterAir focuses on this documentation and communication gap.

---

## Connection to the Hackathon Theme

### After the Headlines

Public attention to occupational respiratory hazards may come and go, but agricultural workers continue encountering the underlying exposures during their everyday work.

AfterAir addresses what remains beyond public attention by providing workers with a practical way to document occupational exposures and symptoms, access educational guidance and communicate their histories to healthcare professionals.

The project focuses on an enduring problem rather than a temporary news event.

---

## Our Solution

AfterAir brings occupational exposure documentation, symptom tracking, prevention education and clinical communication together in a single accessible application.

The platform is designed around three principles:

1. **Accessibility:** Free to access without requiring an account.
2. **Continuity:** Support for recording exposures and symptoms over time.
3. **Communication:** Structured information that workers can share with healthcare professionals.

AfterAir is not designed to replace medical professionals. It is designed to help workers arrive at clinical conversations with a clearer account of their occupational experiences.

---

## Core Features

### 1. Adaptive Exposure Assessment

A structured questionnaire that collects relevant occupational information and presents follow-up questions based on the user's responses.

The assessment helps workers document:

- Occupational activities.
- Potential exposure sources.
- Workplace conditions.
- Reported respiratory symptoms.
- Relevant occupational history.

The assessment organizes user-reported information without assigning a disease probability or making a diagnosis.

### 2. Exposure and Symptom Journal

A digital journal for recording occupational exposures and reported symptoms over time.

Workers can maintain dated entries and review their history through organized records, timelines and visual summaries.

This supports more consistent documentation than relying exclusively on memory.

### 3. Interactive Dashboard

A centralized interface for accessing assessment information, journal records and other platform features.

The dashboard provides a structured overview of recorded information and supports navigation throughout the application.

### 4. Prevention Support

Educational occupational safety guidance that considers practical workplace and financial constraints.

The prevention section encourages users to learn about exposure reduction, safer working practices and appropriate protective measures.

It does not prescribe treatment or guarantee protection against disease.

### 5. Clinical Handover Report

A structured, printable summary of user-reported occupational history and symptoms.

The report is designed to help workers communicate relevant information during healthcare appointments.

It supports communication by organizing:

- Occupational history.
- Reported exposures.
- Reported symptoms.
- Available journal information.
- Information gaps and questions to discuss with a healthcare professional.

The report is not a medical certificate, clinical diagnosis or validated risk assessment.

### 6. Evidence Centre

A dedicated section for the scientific and occupational health information underlying the project.

Sources are distinguished according to their verification status to encourage transparency and responsible interpretation.

### 7. Interactive Demonstration Mode

A demonstration environment using synthetic records that allows judges, researchers and visitors to explore the platform without entering real personal health information.

### 8. Browser-Based Data Persistence

AfterAir stores user records locally in the browser.

Saved records can remain available after refreshing or reopening the application in the same browser, subject to browser storage settings.

No account is required to access the core application.

---

## How AfterAir Works

```mermaid
flowchart TD
    A[Open AfterAir] --> B{Choose Mode}
    B --> C[Personal Assessment]
    B --> D[Explore Demo]
    C --> E[Record Occupational History]
    E --> F[Dashboard]
    D --> F
    F --> G[Exposure and Symptom Journal]
    F --> H[Prevention Support]
    F --> I[Evidence Centre]
    G --> J[Clinical Handover Report]
    F --> J
    J --> K[Discuss Records with Healthcare Professional]
```

The workflow is designed to connect everyday occupational observations with structured documentation and healthcare communication.

---

## What Makes AfterAir Different?

AfterAir focuses specifically on the intersection of agricultural respiratory exposure, longitudinal documentation and clinical communication.

| Design Area | AfterAir's Approach |
|---|---|
| Occupational focus | Agricultural respiratory exposures |
| Documentation | Structured exposure and symptom records |
| Continuity | Dated journal entries and historical summaries |
| Accessibility | Free access without mandatory registration |
| Prevention | Educational guidance considering practical constraints |
| Clinical communication | Structured, printable handover reports |
| Transparency | Explicit medical limitations and evidence status |
| Demonstration | Synthetic records for safe exploration |

The contribution of AfterAir is the integration of these capabilities into a worker-oriented workflow.

The project does not claim to be the first occupational health application or to replace existing clinical and occupational safety systems.

---

## Technical Architecture

AfterAir is implemented as a browser-accessible web application using a modern TypeScript-based development stack.

```mermaid
flowchart TD
    A[User Browser] --> B[React User Interface]
    B --> C[TanStack Start Application]
    C --> D[Assessment Module]
    C --> E[Journal Module]
    C --> F[Prevention Module]
    C --> G[Report Module]
    C --> H[Evidence Module]
    D --> I[Application State]
    E --> I
    I <--> J[Browser Storage]
    I --> G
```

### Technology Stack

| Technology | Purpose |
|---|---|
| TypeScript | Type-safe application development |
| React | Component-based user interface |
| TanStack Start | Application framework |
| TanStack Router | Application routing |
| Tailwind CSS | Responsive interface styling |
| Vite | Development and build tooling |
| Lucide React | Interface icons |
| Browser Storage | Local record persistence |
| Git and GitHub | Version control and source repository |
| Vercel | Public application deployment |

---

## Privacy and Data Handling

AfterAir is designed around browser-based record storage rather than mandatory account registration.

- User records are stored locally in the browser.
- Core functionality does not require account creation.
- Demonstration records are synthetic.
- Records are not intended to synchronize automatically between devices.
- Clearing browser storage may remove saved records.
- Users should exercise caution when using shared or public computers.

Local storage is not equivalent to encrypted medical record storage.

AfterAir has not undergone a comprehensive privacy, security or regulatory compliance audit.

---

## Scientific Foundation

AfterAir is informed by occupational respiratory health research concerning:

- Agricultural organic dust exposure.
- Hypersensitivity pneumonitis.
- Occupational exposure history collection.
- Respiratory symptom documentation.
- Workplace exposure reduction.
- Communication between workers and healthcare professionals.

The project recognizes that occupational exposures and respiratory symptoms require professional interpretation.

Scientific information supports the educational and documentation objectives of AfterAir, rather than an automated diagnostic system.

The application's Evidence Centre distinguishes verified sources from material requiring further verification.

---

## Installation and Local Development

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/heimerus1-del/AfterAir.git
cd AfterAir
```

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

For Windows PowerShell, if required:

```powershell
npm.cmd run dev
```

Open the local URL displayed in the terminal.

The development server has been run locally at:

http://localhost:8080/

### Production Build

```bash
npm run build
```

---

## Public Deployment

AfterAir is deployed through Vercel and connected to its GitHub repository.

**Production URL:**

https://after-air.vercel.app/

The public deployment allows users and hackathon judges to explore the application without installing development tools.

---

## Testing and Validation

The deployed application has undergone basic manual functionality testing.

| Test | Result |
|---|---|
| Public website accessibility | Passed |
| Homepage rendering | Passed |
| Navigation and buttons | Passed |
| Manual feature exploration | Passed |
| Incognito browser accessibility | Passed |
| Browser data persistence | Passed |
| Direct dashboard navigation | Passed |
| Page refresh and reload | Passed |

### Data Persistence Test

A synthetic journal record was saved and checked after refreshing or reopening the application. The record remained available in the same browser.

### Accessibility Test

The deployed website was opened in an incognito browser session to verify that a first-time visitor could access the application.

### Routing Test

The dashboard was accessed directly through its public URL and refreshed successfully.

These results represent basic manual application testing, not comprehensive automated testing, clinical validation or a formal security audit.

---

## Intended Impact

AfterAir aims to support:

- More organized occupational exposure histories.
- More consistent documentation of reported symptoms.
- Greater awareness of occupational respiratory hazards.
- Better-prepared conversations with healthcare professionals.
- Improved access to practical occupational safety education.

These are intended benefits, not experimentally demonstrated health outcomes.

Future evaluation would be required to determine whether the application improves documentation quality, clinical communication or occupational health outcomes in real-world settings.

---

## Medical and Ethical Limitations

AfterAir is an educational and record-keeping application.

It does not:

- Diagnose hypersensitivity pneumonitis.
- Diagnose pulmonary fibrosis or other medical conditions.
- Calculate disease probabilities or clinical risk scores.
- Prescribe medication or medical treatment.
- Replace professional medical evaluation.
- Guarantee prevention of occupational respiratory disease.
- Claim clinically demonstrated improvements in health outcomes.

All recorded exposures and symptoms are user-reported information rather than verified clinical findings.

Severe or sudden breathing difficulty requires urgent medical attention.

---

## Future Development

Potential future extensions include:

- Multilingual accessibility.
- Expanded occupational exposure libraries.
- Offline-first functionality.
- Improved accessibility for low-literacy users.
- Additional report export formats.
- Privacy-preserving data portability.
- Collaboration with occupational health professionals.
- Usability studies with agricultural workers.
- Independent evaluation of documentation quality.
- Comprehensive privacy and security assessment.

These features represent future development directions and are not claimed as completed functionality.

---

## Development Transparency

AfterAir was developed as a hackathon software project using AI-assisted development tools, including Lovable and ChatGPT, alongside team-directed development, integration, manual testing and deployment.

The repository preserves its existing development history, including inherited framework and starter-template commits.

The application builds on the team's prior interest in agricultural respiratory health. Earlier research and hardware concepts informed the problem selection but are distinct from the AfterAir software deliverable.

Hackathon eligibility remains subject to the organizers' interpretation of the competition rules.

---

## Acknowledgements

AfterAir acknowledges the contributions of agricultural workers, occupational health researchers, healthcare professionals and organizations working to improve respiratory health and workplace safety.

The project is motivated by the need to make occupational exposure documentation more accessible, continuous and useful.

---


---

## Scientific Evidence and Research References

AfterAir is informed by published occupational health research, international clinical guidelines and historical agricultural health coverage.

### 1. Scientific Evidence Supporting the Problem

A 2021 systematic review of occupational hypersensitivity pneumonitis examined 327 articles and identified:

- 125 occupational sources of exposure.
- 158 different antigens or haptens.
- 14 categories of occupational activity.

The researchers identified incomplete occupational exposure histories as a potential cause of disease misclassification.

These findings support the importance of systematically documenting occupational exposures and communicating relevant information to healthcare professionals.

**Reference:**

Kongsupon, N., Walters, G. I., & Sadhra, S. S. (2021). Occupational causes of hypersensitivity pneumonitis: a systematic review and compendium. Occupational Medicine, 71(6–7), 255–259.

- DOI: https://doi.org/10.1093/occmed/kqab082
- Full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC8486273/

### 2. The Occupational Exposure Documentation Gap

An official American Thoracic Society workshop report identified limitations in existing exposure assessment methods and highlighted the need for standardized, validated questionnaires appropriate for different geographical and occupational settings.

The report emphasizes comprehensive exposure histories as an important component of clinical evaluation.

AfterAir addresses the worker-facing documentation component of this challenge through structured assessments, longitudinal journals and clinical handover reports.

**Reference:**

Johannson, K. A., et al. (2020). Exposure Assessment Tools for Hypersensitivity Pneumonitis: An Official American Thoracic Society Workshop Report. Annals of the American Thoracic Society, 17(12), 1501–1509.

- DOI: https://doi.org/10.1513/AnnalsATS.202008-942ST
- Full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC7706597/

### 3. International Clinical Guidelines

International clinical guidelines developed by the American Thoracic Society, Japanese Respiratory Society and Latin American Thoracic Association emphasize the importance of collecting comprehensive exposure histories when evaluating suspected hypersensitivity pneumonitis.

The guidelines recognize the potential usefulness of structured questionnaires while emphasizing the need for further validation.

This supports AfterAir's documentation-oriented approach without establishing its questionnaire as a clinically validated diagnostic instrument.

**Reference:**

Raghu, G., et al. (2020). Diagnosis of Hypersensitivity Pneumonitis in Adults: An Official ATS/JRS/ALAT Clinical Practice Guideline. American Journal of Respiratory and Critical Care Medicine, 202(3), e36–e69.

- DOI: https://doi.org/10.1164/rccm.202005-2032ST
- Full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC7397797/

---

## Historical Coverage and Hackathon Theme

### After the Headlines

On April 25, 2018, the Farmers and Consumers Market Bulletin published an article titled "Mercer Medical Moment: Farmer's Lung," discussing agricultural respiratory hazards associated with exposure to mould-contaminated hay, straw and grain.

Subsequent scientific research continued to identify challenges in occupational exposure assessment and documentation.

AfterAir addresses this enduring problem by helping agricultural workers preserve exposure and symptom histories beyond individual incidents and periods of public attention.

**Historical Reference:**

King, J. W. (2018). Mercer Medical Moment: Farmer's Lung. Farmers and Consumers Market Bulletin, April 25, 2018, p. 6.

- Original publication: https://www.forms.agr.georgia.gov/MBADS/pdf/2018/042518-Market-Bulletin.pdf#page=6
- Digital archive: https://dlg.usg.edu/record/dlg_ggpd_i-ga-ba400-b-pp1-bf2-b105-s9-belec-p-btext

---

## Why AfterAir Matters

Agricultural respiratory exposures are not limited to isolated incidents. Workers may encounter potential respiratory hazards repeatedly throughout their working lives.

AfterAir focuses on preserving information that may otherwise be difficult to reconstruct retrospectively.

Its intended contributions include:

- Accessible occupational exposure documentation.
- Continuous symptom and exposure tracking.
- Greater awareness of respiratory hazards.
- Structured communication with healthcare professionals.
- Free access without mandatory account registration.
- Practical prevention education.

The project's contribution is integrating these capabilities into a single worker-oriented application.

---

## Research-to-Feature Mapping

| Scientific or Practical Challenge | AfterAir Feature |
|---|---|
| Incomplete occupational exposure histories | Structured exposure assessment |
| Difficulty recalling historical exposures | Longitudinal exposure journal |
| Difficulty documenting symptom patterns | Symptom tracking |
| Limited occupational hazard awareness | Prevention education |
| Fragmented information during clinical conversations | Clinical handover report |
| Need for transparent scientific information | Evidence Centre |

---

## Scientific Integrity and Limitations

The cited research establishes the importance of occupational respiratory hazards and comprehensive exposure assessment.

It does not constitute clinical validation of AfterAir.

AfterAir does not claim to:

- Diagnose hypersensitivity pneumonitis or other respiratory diseases.
- Calculate clinically validated disease probabilities.
- Prescribe medical treatment.
- Prevent pulmonary fibrosis.
- Reduce mortality or disease incidence.
- Replace professional medical evaluation.

The historical publication demonstrates earlier public coverage of agricultural respiratory hazards. A quantitative analysis of declining media attention has not been performed.

Existing occupational health tools and educational resources address related challenges. AfterAir's originality lies in its integrated implementation rather than a claim of exclusive worldwide novelty.

Future clinical, usability and security evaluations would be necessary before establishing measurable real-world effectiveness.

---

**Evidence-informed. Worker-centered. Transparent by design.**


## Project Information

**Project:** AfterAir

**Competition:** Blind Spot Hackathon 2026

**Theme:** After the Headlines

**Category:** Occupational Health, Public Health and Social Impact

**Live Website:** https://after-air.vercel.app/

**Source Code:** https://github.com/heimerus1-del/AfterAir

---

### The headlines fade. The exposure remains.

AfterAir exists to help ensure that when public attention moves on, the occupational experiences of workers do not disappear with it.
