export const metadata = {
  title: 'Terms of Service - ZAMORA',
  description: 'ZAMORA terms and conditions',
};

export default function TermsPage() {
  return (
    <section className="view active">
      <div className="page-container small reveal-on-scroll">
        <div style={{ textAlign: 'center', marginBottom: '100px' }}>
          <h1 style={{ fontSize: '3rem' }}>TERMS OF SERVICE</h1>
        </div>

        <div className="legal-text">
          <section>
            <h4>1. SCOPE OF ENGAGEMENT</h4>
            <p>
              By accessing ZAMORA.com, you enter into a binding agreement to adhere to these terms.
              Our digital boutique is designed for refined, personal acquisition only.
            </p>
          </section>

          <section>
            <h4>2. ACQUISITION & VALUATION</h4>
            <p>
              All selections are subject to availability and formal acceptance. Pricing is inclusive
              of current VAT where applicable. ZAMORA reserves the right to adjust valuations in the
              event of unforeseen discrepancies.
            </p>
          </section>

          <section>
            <h4>3. CLIENT ACCOUNTABILITY</h4>
            <p>
              As a patron of ZAMORA, you hold the sole responsibility for maintaining the sanctity
              of your account credentials and all activities occurring thereunder.
            </p>
          </section>

          <section>
            <h4>4. INTELLECTUAL PROPERTY</h4>
            <p>
              All content, designs, and trademarks displayed on this site are the exclusive property
              of ZAMORA and may not be reproduced without express written consent.
            </p>
          </section>

          <section>
            <h4>5. LIMITATION OF LIABILITY</h4>
            <p>
              ZAMORA shall not be held liable for any indirect, incidental, or consequential damages
              arising from the use of our services or products.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
