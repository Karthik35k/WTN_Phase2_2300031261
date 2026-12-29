import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import PropertyForm from '../components/PropertyForm';

export default function AddPropertyPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const res = await api.post('/properties', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Property published successfully!');
      navigate(`/properties/${res.data.data._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white shadow">
          <PlusCircle className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Add New Property Listing</h1>
          <p className="text-sm text-slate-500">Provide accurate details, map coordinates, nearby places, and photos.</p>
        </div>
      </div>

      <PropertyForm mode="create" onSubmit={handleSubmit} submitting={submitting} />
    </div>
  );
}
