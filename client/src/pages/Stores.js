import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Store, Search } from 'lucide-react';
import axios from 'axios';

const Stores = () => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const { data: storesData, isLoading, error } = useQuery(
    ['stores', searchQuery],
    () => {
      const params = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      return axios.get(`/api/stores${params}`).then(res => res.data);
    },
    { keepPreviousData: true }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    // The query will automatically update due to the query dependency
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading stores. Please try again.</p>
      </div>
    );
  }

  const { stores } = storesData;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Stores</h1>
        <p className="text-gray-600">Discover amazing local stores and their products</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <form onSubmit={handleSearch} className="max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stores..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </form>
      </div>

      {/* Stores Grid */}
      {stores?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <Link key={store._id} to={`/store/${store._id}`} className="block">
              <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                    {store.logo ? (
                      <img src={store.logo} alt={store.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <Store className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 truncate">{store.name}</h3>
                    <p className="text-sm text-gray-600">Store Owner</p>
                  </div>
                </div>
                
                <p className="text-gray-700 mb-4 line-clamp-2">{store.description}</p>
                
                {store.contact && (
                  <div className="space-y-1 text-sm text-gray-600">
                    {store.contact.email && (
                      <p><span className="font-medium">Email:</span> {store.contact.email}</p>
                    )}
                    {store.contact.phone && (
                      <p><span className="font-medium">Phone:</span> {store.contact.phone}</p>
                    )}
                    {store.address && store.address.city && (
                      <p><span className="font-medium">Location:</span> {store.address.city}, {store.address.state}</p>
                    )}
                  </div>
                )}
                
                <div className="mt-4 text-primary-600 font-medium text-sm">
                  View Store →
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No stores found</h3>
          <p className="text-gray-600">
            {searchQuery ? 'Try adjusting your search terms' : 'No stores are available at the moment'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Stores;
