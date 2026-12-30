
import { Pencil, Trash2 } from "lucide-react";
import { getImageUrl } from "../services/studentApi";
function StudentTable({ students, onEdit, onDelete }) {
  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">

          <thead className="border-b bg-gray-50">
            <tr className="text-sm text-gray-600">
              <th className="px-5 py-4 font-semibold">Image</th>
              <th className="px-5 py-4 font-semibold">Student ID</th>
              <th className="px-5 py-4 font-semibold">Name</th>
              <th className="px-5 py-4 font-semibold">Email</th>
              <th className="px-5 py-4 font-semibold">Age</th>
              <th className="px-5 py-4 font-semibold">District</th>
              <th className="px-5 py-4 text-center font-semibold">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">

            {students.map((student) => (
              <tr
                key={student.id}
                className="transition hover:bg-violet-50/50"
              >

                <td className="px-5 py-4">
                  <img
                    src={getImageUrl(student.image) || "https://placehold.co/100"}
                    alt={student.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                </td>

                <td className="px-5 py-4 text-sm font-medium text-gray-700">
                  {student.student_id}
                </td>

                <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                  {student.name}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {student.email}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {student.age}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {student.district}
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-center gap-2">

                    {/* Edit Button */}
                    <button
                      onClick={() => onEdit(student)}
                      className="rounded-md border border-gray-300 p-2 text-gray-600 hover:bg-violet-100 hover:text-violet-600"
                      title="Edit Student"
                    >
                      <Pencil size={16} />
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => onDelete(student.id)}
                      className="rounded-md bg-red-500 p-2 text-white hover:bg-red-600"
                      title="Delete Student"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>
                </td>

              </tr>
            ))}

            {students.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  className="py-10 text-center text-gray-500"
                >
                  No students found.
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StudentTable;
