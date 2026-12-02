import ComplaintForm from '../components/ComplaintForm.jsx';

export default function DepositComplaint() {
  return (
    <ComplaintForm
      type="Deposit"
      title="Deposit Complaint"
      amountLabel="Enter Deposit Amount"
      amountError="Please enter the deposit amount"
      uploadLabel="Upload Payment Image"
      uploadText="Tap to upload payment image"
      modalText="Your deposit complaint has been submitted successfully. Our team will review it soon."
      showAmount
      showStatus
    />
  );
}
