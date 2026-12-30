

import StudentForm from "./StudentForm";

function StudentModal({
  isOpen,
  onClose,
  onSubmit,
  selectedStudent,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {selectedStudent ? "Edit Student" : "Add New Student"}
          </h2>

          <button onClick={onClose}>
            &times;
          </button>
        </div>

        <StudentForm
          onSubmit={onSubmit}
          onCancel={onClose}
          selectedStudent={selectedStudent}
        />

      </div>
    </div>
  );
}

export default StudentModal;