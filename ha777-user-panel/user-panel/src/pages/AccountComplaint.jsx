import ComplaintForm from '../components/ComplaintForm.jsx';

export default function AccountComplaint() {
  return (
    <ComplaintForm
      type="Account"
      title="Account Complaint"
      uploadLabel="Upload Problem Image"
      uploadText="Tap to upload problem image"
      modalText="Your account complaint has been submitted successfully. Our team will review it soon."
      showAmount={false}
      showStatus={false}
      showMessage
    />
  );
}
