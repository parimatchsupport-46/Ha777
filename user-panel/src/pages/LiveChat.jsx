import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveChatUrl } from '../firebase/liveChat.js';

export default function LiveChat() {
  const navigate = useNavigate();
  const { url, ready } = useLiveChatUrl();

  useEffect(() => {
    if (!ready) return;

    if (url) {
      // Admin panel se set kiya hua chat URL
      window.location.replace(url);
    } else {
      // Admin ne URL set nahi kiya — wapas home
      const timer = setTimeout(() => navigate('/', { replace: true }), 2200);
      return () => clearTimeout(timer);
    }
  }, [ready, url, navigate]);

  return (
    <section className="form-section">
      <div className="container">
        <div className="form-card chat-redirect">
          <span className="chat-spinner" />
          <h1 className="form-title">
            {url || !ready ? 'Opening Live Chat…' : 'Live Chat Not Available'}
          </h1>
          <p className="chat-redirect-text">
            {url || !ready
              ? 'Please wait, you are being redirected to our live chat support.'
              : 'Live chat is not available right now. Please try again later or submit a complaint.'}
          </p>
          {ready && url && (
            <a className="btn-get-help chat-manual" href={url}>Open Chat</a>
          )}
        </div>
      </div>
    </section>
  );
}
