import { useSelector } from "react-redux";

// Grouped to match the reference UI's 4 numbered sections
const SECTIONS = [
  {
    title: "1. ORIGIN & CUSTOMER DETAILS",
    fields: [
      ["complaint_source", "Complaint Source"],
      ["customer_name", "Customer Name"],
    ],
  },
  {
    title: "2. PRODUCT & BATCH IDENTIFICATION",
    fields: [
      ["product_name", "Product Name"],
      ["product_strength_grade", "Product Strength/Grade"],
      ["batch_number", "Batch/Lot Number"],
      ["manufacturing_date", "Manufacturing Date"],
      ["expiry_date", "Expiry Date"],
      ["quantity_affected", "Quantity Affected"],
    ],
  },
  {
    title: "3. COMPLAINT DETAILS",
    fields: [
      ["complaint_type", "Complaint Type"],
      ["complaint_date", "Complaint Date"],
    ],
    fullWidthFields: [["description", "Detailed Complaint Description"]],
  },
  {
    title: "4. INITIAL ASSESSMENT & PRIORITY",
    fields: [
      ["initial_severity", "Initial Severity"],
      ["priority", "Priority"],
    ],
  },
];

export default function ComplaintForm() {
  const { fields, riskAssessment } = useSelector((s) => s.complaint);

  const renderField = ([key, label]) => (
    <div className="form-field" key={key}>
      <label>{label}</label>
      <input
        readOnly
        className={fields[key] ? "filled" : "empty"}
        value={fields[key] || "Awaiting AI extraction..."}
      />
    </div>
  );

  // pairs fields two-at-a-time into a row, like the screenshot's grid
  const renderRows = (fieldList) => {
    const rows = [];
    for (let i = 0; i < fieldList.length; i += 2) {
      const pair = fieldList.slice(i, i + 2);
      rows.push(
        <div className="field-row" key={i}>
          {pair.map(renderField)}
        </div>
      );
    }
    return rows;
  };

  return (
    <div className="complaint-form">
      <div className="form-header">
        <div>
          <h2>Log Customer Complaint</h2>
          <p className="subtitle">API & PDF Quality Assurance Module</p>
        </div>
        <span className="status-badge">Pending Triage</span>
      </div>

      {SECTIONS.map((section) => (
        <div className="form-section" key={section.title}>
          <h3 className="section-title">{section.title}</h3>
          {renderRows(section.fields)}
          {section.fullWidthFields?.map(([key, label]) => (
            <div className="form-field full-width" key={key}>
              <label>{label}</label>
              <textarea
                readOnly
                className={fields[key] ? "filled" : "empty"}
                value={fields[key] || "Awaiting AI extraction..."}
                rows={3}
              />
            </div>
          ))}
        </div>
      ))}

      {riskAssessment && (
        <div className="risk-assessment">
          <h3 className="section-title">AI Copilot Risk Assessment</h3>
          <p><strong>Severity:</strong> {riskAssessment.severity}</p>
          <p><strong>Priority:</strong> {riskAssessment.priority}</p>
          <ul>
            {riskAssessment.suggested_actions?.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
          <p className="rationale">{riskAssessment.rationale}</p>
        </div>
      )}

      <div className="form-footer">
        <button type="button" className="btn-reset">↺ Reset Form</button>
        <button type="button" className="btn-save">💾 Save Complaint</button>
      </div>
    </div>
  );
}