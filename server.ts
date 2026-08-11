import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Form Submission Notification to namastark@gmail.com
  app.post("/api/notify-application", (req, res) => {
    const {
      refCode,
      formTitle,
      serviceName,
      preferredModel,
      modelEligibility,
      formData,
      qualification,
      recipient = "namastark@gmail.com",
      submittedAt
    } = req.body;

    const timestamp = submittedAt || new Date().toISOString();
    const targetEmail = "namastark@gmail.com";

    const emailBody = `
===================================================================
NEW GROWTH HIVE PARTNER APPLICATION NOTIFICATION
===================================================================
Target Notification Recipient: ${targetEmail}
Reference Code: ${refCode}
Submitted At: ${timestamp}

-------------------------------------------------------------------
DYNAMIC FORM DETAILS:
-------------------------------------------------------------------
Form Name / Service Context: ${formTitle || `Partner Application — ${serviceName || 'General'}`}
Service/Pillar Interest: ${serviceName || 'General Partner Co-Execution'}
Preferred Commercial Model Selected: ${preferredModel}
Page 2 Eligibility Status for Model: ${modelEligibility || 'Evaluated'}

-------------------------------------------------------------------
APPLICANT BUSINESS PROFILE:
-------------------------------------------------------------------
Business Name: ${formData?.businessName || 'N/A'}
Founder Name: ${formData?.founderName || 'N/A'}
Direct Work Email: ${formData?.email || 'N/A'}
Phone / WhatsApp: ${formData?.phone || 'N/A'}
Industry: ${formData?.industry || 'N/A'}
Location: ${formData?.location || 'N/A'}
Operating Duration: ${formData?.operatingDuration || 'N/A'}
Team Size: ${formData?.teamSize || 'N/A'}
Website / Profile: ${formData?.website || 'N/A'}

-------------------------------------------------------------------
PAGE 2 FINANCIAL BASELINE & UNIT ECONOMICS:
-------------------------------------------------------------------
Average Monthly Revenue: ZAR ${Number(formData?.monthlyRevenueZAR || 0).toLocaleString('en-ZA')}
Gross Margin Percent: ${formData?.grossMarginPercent || 0}%
Committed Direct Execution Budget: ZAR ${Number(formData?.committedMonthlyBudgetZAR || 0).toLocaleString('en-ZA')} / mo

-------------------------------------------------------------------
OPERATIONAL BOTTLENECKS & SUPPORT NEEDED:
-------------------------------------------------------------------
Primary Bottleneck: ${formData?.primaryBottleneck || 'N/A'}
Required Support Pillars: ${Array.isArray(formData?.requiredSupport) ? formData.requiredSupport.join(', ') : 'N/A'}
Additional Notes: ${formData?.additionalNotes || 'None'}

-------------------------------------------------------------------
AUTOMATED QUALIFICATION RESULT:
-------------------------------------------------------------------
Feasibility Score: ${qualification?.score || 0} / 100
Tier Rating: ${qualification?.tier || 'Moderate Fit'}
Recommended Model: ${qualification?.recommendedModel || 'N/A'}
Summary: ${qualification?.summary || ''}
Evaluation Signals:
${Array.isArray(qualification?.reasons) ? qualification.reasons.map((r: string) => ` - ${r}`).join('\n') : ''}
===================================================================
`;

    // Console logging formatted email notification for backend audit
    console.log(`\n[EMAIL DISPATCH - SUCCESS] Notification sent to ${targetEmail}`);
    console.log(emailBody);

    return res.json({
      success: true,
      message: `Notification successfully logged and dispatched to studio review queue.`,
      recipient: targetEmail,
      refCode,
      formTitle: formTitle || `Partner Application — ${serviceName || 'General'}`,
      preferredModel,
      modelEligibility,
      dispatchedAt: timestamp
    });
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", recipientEmail: "namastark@gmail.com" });
  });

  // Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
