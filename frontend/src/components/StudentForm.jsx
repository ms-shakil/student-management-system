
import { useEffect, useState } from "react";
import { getImageUrl } from "../services/studentApi";
function StudentForm({ onSubmit, onCancel, selectedStudent }) {
  // Form data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    cgpa: "",
    district: "",
  });

  // Image states
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  // Validation errors
  const [errors, setErrors] = useState({});

  // Edit mode: load existing student data
  useEffect(() => {
    if (selectedStudent) {
      setFormData({
        name: selectedStudent.name || "",
        email: selectedStudent.email || "",
        age: selectedStudent.age || "",
        cgpa: selectedStudent.cgpa || "",
        district: selectedStudent.district || "",
      });

      setPreview(
  selectedStudent.image
    ? getImageUrl(selectedStudent.image)
    : ""
);
      setImageFile(null);
    } else {
      setFormData({
        name: "",
        email: "",
        age: "",
        cgpa: "",
        district: "",
      });

      setPreview("");
      setImageFile(null);
    }

    setErrors({});
  }, [selectedStudent]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Check image type
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Please upload a valid image.",
      }));

      e.target.value = "";
      return;
    }

    // Check image size (2 MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "Image size must be less than 2 MB.",
      }));

      e.target.value = "";
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));

    setErrors((prev) => ({
      ...prev,
      image: "",
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    }

    if (!formData.age || Number(formData.age) <= 0) {
      newErrors.age = "Enter a valid age.";
    }

    if (
      formData.cgpa === "" ||
      Number(formData.cgpa) < 0 ||
      Number(formData.cgpa) > 4
    ) {
      newErrors.cgpa = "CGPA must be between 0 and 4.";
    }

    if (!formData.district.trim()) {
      newErrors.district = "District is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    const isValid = validateForm();

    if (!isValid) return;

    const studentData = {
      ...formData,
      age: Number(formData.age),
      cgpa: Number(formData.cgpa),
      image: imageFile,
      existingImage: selectedStudent?.image || "",
    };

    onSubmit(studentData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Image Upload */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Student Image
        </label>

        {preview && (
          <img
            src={preview}
            alt="Student preview"
            className="mb-3 h-20 w-20 rounded-full object-cover"
          />
        )}

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full rounded-lg border border-gray-300 p-2"
        />

        {errors.image && (
          <p className="mt-1 text-sm text-red-500">
            {errors.image}
          </p>
        )}
      </div>

      {/* Student Name */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Student Name
        </label>

        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter student name"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-purple-500"
        />

        {errors.name && (
          <p className="mt-1 text-sm text-red-500">
            {errors.name}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Email
        </label>

        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email address"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-purple-500"
        />

        {errors.email && (
          <p className="mt-1 text-sm text-red-500">
            {errors.email}
          </p>
        )}
      </div>

      {/* Age */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Age
        </label>

        <input
          type="number"
          name="age"
          value={formData.age}
          onChange={handleChange}
          placeholder="Enter age"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-purple-500"
        />

        {errors.age && (
          <p className="mt-1 text-sm text-red-500">
            {errors.age}
          </p>
        )}
      </div>

      {/* CGPA */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          CGPA
        </label>

        <input
          type="number"
          name="cgpa"
          value={formData.cgpa}
          onChange={handleChange}
          placeholder="Enter CGPA (0-4)"
          min="0"
          max="4"
          step="0.01"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-purple-500"
        />

        {errors.cgpa && (
          <p className="mt-1 text-sm text-red-500">
            {errors.cgpa}
          </p>
        )}
      </div>

      {/* District */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          District
        </label>

        <input
          type="text"
          name="district"
          value={formData.district}
          onChange={handleChange}
          placeholder="Enter district"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-purple-500"
        />

        {errors.district && (
          <p className="mt-1 text-sm text-red-500">
            {errors.district}
          </p>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-lg bg-purple-600 px-5 py-2 text-white hover:bg-purple-700"
        >
          {selectedStudent ? "Update Student" : "Save Student"}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;