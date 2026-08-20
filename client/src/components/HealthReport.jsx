function HealthReport({
  report,
  onNewCall,
}) {
  if (!report) {
    return null
  }

  return (
    <div className="screen report-screen">
      <div className="report-card">
        <div className="report-header">
          <div className="report-icon">
            ✓
          </div>

          <div>
            <h1>Health Screening Report</h1>

            <p>
              AI-generated summary of the
              conversation
            </p>
          </div>
        </div>

        <div className="status-banner">
          Screening status:{' '}
          <strong>
            {report.screeningStatus ||
              'incomplete'}
          </strong>
        </div>

        <section>
          <h2>Patient</h2>

          <p>
            {report.patientName ||
              'Not provided'}
          </p>
        </section>

        <section>
          <h2>Main Concern</h2>

          <p>
            {report.mainConcern ||
              'Not provided'}
          </p>
        </section>

        <section>
          <h2>Key Symptoms</h2>

          {report.keySymptoms?.length ? (
            <ul>
              {report.keySymptoms.map(
                (symptom, index) => (
                  <li key={index}>
                    {symptom}
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p>Not provided</p>
          )}
        </section>

        <div className="two-column">
          <section>
            <h2>Duration</h2>

            <p>
              {report.duration ||
                'Not provided'}
            </p>
          </section>

          <section>
            <h2>Severity</h2>

            <p>
              {report.severity ||
                'Not provided'}
            </p>
          </section>
        </div>

        <section>
          <h2>Related Symptoms</h2>

          {report.relatedSymptoms
            ?.length ? (
            <ul>
              {report.relatedSymptoms.map(
                (symptom, index) => (
                  <li key={index}>
                    {symptom}
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p>None reported</p>
          )}
        </section>

        <section>
          <h2>Summary</h2>

          <p>
            {report.summary ||
              'No summary available.'}
          </p>
        </section>

        <section>
          <h2>Follow-up</h2>

          {report.followUp?.length ? (
            <ul>
              {report.followUp.map(
                (item, index) => (
                  <li key={index}>
                    {item}
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p>
              No specific follow-up items
              were identified.
            </p>
          )}
        </section>

        <div className="medical-disclaimer">
          This report is an AI-generated
          screening summary and is not a
          medical diagnosis. Consult a
          qualified healthcare professional
          for medical advice.
        </div>

        <button
          className="primary-button"
          onClick={onNewCall}
        >
          Start New Call
        </button>
      </div>
    </div>
  )
}

export default HealthReport