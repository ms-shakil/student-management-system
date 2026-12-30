
import { useCallback, useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import StudentTable from "./components/StudentTable";
import StudentModal from "./components/StudentModal";

import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  uploadStudentImage,
} from "./services/studentApi";

function App() {
  // Student list
  const [students, setStudents] = useState([]);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("All");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Get readable error message
  const getErrorMessage = (error) => {
    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg).join("\n");
    }

    if (typeof detail === "string") {
      return detail;
    }

    return error.message || "Something went wrong. Please try again.";
  };

  // GET ALL STUDENTS
  const loadStudents = useCallback(async () => {
    try {
      setError("");

      const data = await getStudents();

      console.log("Backend student response:", data);

      const studentList = Array.isArray(data)
        ? data
        : data?.students;

      if (!Array.isArray(studentList)) {
        throw new Error("Invalid student API response.");
      }

      setStudents(studentList);

    } catch (error) {
      console.error("Failed to fetch students:", error);

      setStudents([]);
      setError(getErrorMessage(error));

    } finally {
      setLoading(false);
    }
  }, []);

  // Load students when page opens
  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // GET UNIQUE DISTRICTS
  const districts = [
    ...new Set(
      students
        .map((student) => student.district)
        .filter(Boolean)
    ),
  ].sort();

  // SEARCH AND DISTRICT FILTER
  const filteredStudents = students.filter((student) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      (student.student_id || "").toLowerCase().includes(searchText) ||
      (student.name || "").toLowerCase().includes(searchText) ||
      (student.email || "").toLowerCase().includes(searchText);

    const matchesDistrict =
      selectedDistrict === "All" ||
      student.district === selectedDistrict;

    return matchesSearch && matchesDistrict;
  });

  // CREATE AND UPDATE STUDENT
  const handleFormSubmit = async (data) => {
    if (submitting) return;

    setSubmitting(true);

    const isEditing = Boolean(selectedStudent);

    try {
      // Prepare student data
      const studentData = {
        name: data.name.trim(),
        email: data.email.trim(),
        age: Number(data.age),
        cgpa: Number(data.cgpa),
        district: data.district.trim(),
      };

      let savedStudent;

      if (isEditing) {
        // UPDATE STUDENT
        savedStudent = await updateStudent(
          selectedStudent.id,
          studentData
        );
      } else {
        // CREATE STUDENT
        savedStudent = await createStudent(studentData);
      }

      // Upload new image if selected
      if (data.image) {
        await uploadStudentImage(
          savedStudent.id,
          data.image
        );
      }

      // Refresh student list
      await loadStudents();

      // Close modal
      setIsModalOpen(false);
      setSelectedStudent(null);

      alert(
        isEditing
          ? "Student updated successfully!"
          : "Student created successfully!"
      );

    } catch (error) {
      console.error("Student submission failed:", error);

      console.log("HTTP Status:", error.response?.status);
      console.log("Backend Response:", error.response?.data);

      alert(getErrorMessage(error));

    } finally {
      setSubmitting(false);
    }
  };

  // DELETE STUDENT
  const handleDeleteStudent = async (studentId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      await deleteStudent(studentId);

      await loadStudents();

      alert("Student deleted successfully!");

    } catch (error) {
      console.error("Delete failed:", error);

      alert(getErrorMessage(error));
    }
  };

  // OPEN ADD MODAL
  const handleAddStudent = () => {
    setSelectedStudent(null);
    setIsModalOpen(true);
  };

  // OPEN EDIT MODAL
  const handleEditStudent = (student) => {
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  // CLOSE MODAL
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedStudent(null);
  };

  // CLEAR ALL FILTERS
  const handleClearFilters = () => {
    setSearch("");
    setSelectedDistrict("All");
  };

  return (
    <div className="min-h-screen bg-[#F7F7FC]">

      <div className="mx-auto max-w-[1450px] px-4 py-8 sm:px-6 lg:px-10">

        {/* Navbar */}
        <Navbar
          onAddClick={handleAddStudent}
        />

        {/* Search and District Filter */}
        <SearchBar
          search={search}
          setSearch={setSearch}
          districts={districts}
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
          onClear={handleClearFilters}
        />

        {/* Loading */}
        {loading && (
          <div className="mt-10 text-center text-gray-500">
            Loading students...
          </div>
        )}

        {/* API Error */}
        {!loading && error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">

            <p>{error}</p>

            <button
              onClick={loadStudents}
              className="mt-3 rounded-md bg-red-100 px-4 py-2 text-sm font-semibold hover:bg-red-200"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Student Table */}
        {!loading && !error && (
          <>
            <div className="mt-5 text-sm text-gray-500">
              Showing {filteredStudents.length} of {students.length} students
            </div>

            <StudentTable
              students={filteredStudents}
              onEdit={handleEditStudent}
              onDelete={handleDeleteStudent}
            />
          </>
        )}

        {/* Student Modal */}
        <StudentModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleFormSubmit}
          selectedStudent={selectedStudent}
        />

      </div>
    </div>
  );
}

export default App;
