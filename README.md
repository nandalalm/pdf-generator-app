# Student Assessment PDF Generator

A professional, high-fidelity report generator tailored for **Edusolve Tuition Center**. This tool enables tutors to evaluate students across numerical metrics and qualitative criteria, generating a sleek, branded PDF report for demo sessions.

## 🚀 Deployment (Vercel)

The app is fully optimized for **Vercel** hosting:

1.  Connect your repository to Vercel.
2.  **Build Command**: `npm run build`
3.  **Output Directory**: `dist`
4.  The routing logic for this Single Page Application is handled by the `vercel.json` file in the root.

## ✨ Features
-   **Branded PDF**: Red, White, and Black high-contrast professional layout.
-   **Responsive UI**: Auto-growing multiline inputs and a mobile-friendly grid.
-   **Data Integrity**: Automatic string trimming (`.trim()`) to prevent alignment errors.
-   **Standardized Layout**: Locked 8mm section gaps and a 2mm label-value gap.
-   **Smart Validation**: Prevents report generation until all required diagnostic data is captured.

## 🛠️ Tech Stack
-   **Framework**: React 19 + Vite 6
-   **Styling**: Tailwind CSS 4
-   **PDF Engine**: jsPDF
-   **Icons**: Lucide React

## 📄 Usage
1.  Fill in the **Student Profile** and **Session Details**.
2.  Complete the **Numerical Evaluation** (1-5 scale) with tutor observations.
3.  Add **Qualitative Summary** and **Roadmap** goals.
4.  Click **EXPORT PDF** to generate the branded report.
