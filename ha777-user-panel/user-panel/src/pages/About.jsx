import Accordion from '../components/Accordion.jsx';
import { FAQ_ITEMS } from '../data/faq.js';

export default function About() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="about-wrap">
          <h1 className="page-title page-title-center">About Us</h1>

          <p className="about-lead">
            HA777 Support Portal is available 24/7 to help you with deposit, withdrawal and account
            related issues. Submit your complaint with the required details and our support team will
            review it as soon as possible.
          </p>

          <Accordion items={FAQ_ITEMS} />
        </div>
      </div>
    </section>
  );
}
