import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import PropertyForm from '../components/PropertyForm';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditPropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get(`/properties/${id}?trackView=false`)
      .then((res) => setProperty(res.data.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      await api.put(`/properties/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Property updated successfully!');
      navigate('/agent/listings');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      const res = await api.delete(`/properties/${id}/images/${imageId}`);
      setProperty(res.data.data);
      toast.success('Image removed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      const res = await api.patch(`/properties/${id}/images/${imageId}/primary`);
      setProperty(res.data.data);
      toast.success('Primary image updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading property..." />;
  if (!property) return <div className="p-12 text-center text-slate-600">Property not found.</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white shadow">
          <Edit3 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Edit Property Listing</h1>
          <p className="text-sm text-slate-500">{property.title}</p>
        </div>
      </div>

      <PropertyForm
        mode="edit"
        initialData={property}
        onSubmit={handleSubmit}
        submitting={submitting}
        onDeleteExistingImage={handleDeleteImage}
        onSetPrimaryImage={handleSetPrimary}
      />
    </div>
  );
}
