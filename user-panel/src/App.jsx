import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import AllComplaints from './pages/AllComplaints.jsx';
import DepositComplaint from './pages/DepositComplaint.jsx';
import WithdrawalComplaint from './pages/WithdrawalComplaint.jsx';
import AccountComplaint from './pages/AccountComplaint.jsx';
import LiveChat from './pages/LiveChat.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/complaints" element={<AllComplaints />} />
        <Route path="/complaint/deposit" element={<DepositComplaint />} />
        <Route path="/complaint/withdrawal" element={<WithdrawalComplaint />} />
        <Route path="/complaint/account" element={<AccountComplaint />} />
        <Route path="/live-chat" element={<LiveChat />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
