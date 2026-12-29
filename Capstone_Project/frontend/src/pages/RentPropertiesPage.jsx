import PropertyListingView from '../components/PropertyListingView';

export default function RentPropertiesPage() {
  return (
    <PropertyListingView
      lockedListingType="rent"
      heading="Properties for Rent"
      subtitle="Explore furnished, semi-furnished, and unfurnished homes with transparent monthly rental prices."
    />
  );
}
