
import { Plus } from "lucide-react";

function Navbar({ onAddClick }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Students
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage all your student information
        </p>
      </div>

      <button
  onClick={onAddClick}
  className="bg-purple-600 text-white px-4 py-2 rounded-lg cursor:pointer"
>
  <Plus size={18} />
  Add Student
</button>

    </div>
  );
}

export default Navbar;
