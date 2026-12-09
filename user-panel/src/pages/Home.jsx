import { useNavigate } from 'react-router-dom';
import banner from '../assets/banner.png';
import Accordion from '../components/Accordion.jsx';
import { FAQ_ITEMS } from '../data/faq.js';
import { DepositIcon, WithdrawalIcon, AccountIcon, OtherIcon, LiveChatIcon } from '../components/Icons.jsx';

const OPTIONS = [
  { key: 'deposit', title: 'Deposit Problem', icon: <DepositIcon />, path: '/complaint/deposit' },
  { key: 'withdrawal', title: 'Withdrawal Problem', icon: <WithdrawalIcon />, path: '/complaint/withdrawal' },
  { key: 'account', title: 'Account Problem', icon: <AccountIcon />, path: '/complaint/account' },
  { key: 'other', title: 'Other Requests', icon: <OtherIcon />, path: null },
  { key: 'livechat', title: 'Live Chat', icon: <LiveChatIcon />, path: '/live-chat' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <section className="banner-section">
        <div className="container">
          <div className="banner-wrap">
            <img
              src={banner}
              alt="HA777 Support Portal — We are here to help you 24/7"
              className="banner-img"
            />
          </div>
        </div>
      </section>

      <section className="options-section">
        <div className="container">
          <h2 className="section-title">Select Your Problem</h2>

          <div className="options-grid">
            {OPTIONS.map((opt) => (
              <article className="option-card" data-option={opt.key} key={opt.key}>
                <div className="card-icon">{opt.icon}</div>
                <h2 className="card-title">{opt.title}</h2>

                {opt.path ? (
                  <button className="btn-get-help" type="button" onClick={() => navigate(opt.path)}>
                    Get Help
                  </button>
                ) : (
                  <button className="btn-get-help btn-coming" type="button" disabled>
                    Coming Soon
                  </button>
                )}
              </article>
            ))}
          </div>

          <h2 className="section-title faq-title">Frequently Asked Questions</h2>

          <div className="about-wrap">
            <Accordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </>
  );
}
