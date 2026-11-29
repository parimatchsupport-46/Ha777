import ComplaintForm from '../components/ComplaintForm.jsx';

export default function WithdrawalComplaint() {
  return (
    <ComplaintForm
      type="Withdrawal"
      title="Withdrawal Complaint"
      amountLabel="Enter Withdrawal Amount"
      amountError="Please enter the withdrawal amount"
      uploadLabel="Upload Withdrawal Issue Image"
      uploadText="Tap to upload withdrawal issue image"
      modalText="Your withdrawal complaint has been submitted successfully. Our team will review it soon."
      showAmount
      showStatus
    />
  );
}
