import { useState, useEffect } from 'react';
import { resourceService } from '../services/resourceService';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Search, Filter, Users, MapPin, Calendar, ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export const Resources = () => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        type: '',
        search: '',
    });
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        fetchResources();
    }, [filters]);

    useEffect(() => {
        fetchResources();
    }, [filters, searchParams]); // Add searchParams dependency

    const fetchResources = async () => {
        try {
            const data = await resourceService.getAllResources(filters);

            // Handle Recently Viewed Filter
            if (searchParams.get('filter') === 'recent') {
                const recentIds = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
                setResources(data.filter(r => recentIds.includes(r.id)));
            } else {
                setResources(data);
            }
        } catch (error) {
            console.error('Failed to fetch resources:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setFilters({ ...filters, search: e.target.value });
    };

    const handleTypeFilter = (type) => {
        setFilters({ ...filters, type: filters.type === type ? '' : type });
    };

    return (
        <div className="min-h-screen bg-gia-gray-light">
            {/* Header Section */}
            <div className="bg-white border-b border-gia-gray-light sticky top-0 md:static z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gia-blue-dark">Find a Resource</h1>
                            <p className="text-gia-gray-medium mt-1">Book meeting rooms and vehicles involved in GIA projects</p>
                        </div>

                        <div className="flex gap-2 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gia-gray-medium" />
                                <input
                                    type="text"
                                    placeholder="Search resources..."
                                    className="w-full pl-10 pr-4 py-2 border border-gia-gray-medium/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-gia-blue-primary/20 focus:border-gia-blue-primary transition-all"
                                    value={filters.search}
                                    onChange={handleSearch}
                                />
                            </div>
                            <Button
                                variant="outline"
                                className="md:hidden"
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                            >
                                <Filter className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>

                    {/* Filters - Desktop & Mobile */}
                    <div className={`mt-4 flex gap-3 overflow-x-auto pb-2 ${showMobileFilters ? 'flex' : 'hidden md:flex'}`}>
                        <button
                            onClick={() => handleTypeFilter('')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filters.type === ''
                                ? 'bg-gia-blue-primary text-white shadow-md shadow-gia-blue-primary/20'
                                : 'bg-white text-gia-gray-dark border border-gia-gray-medium/30 hover:bg-gia-gray-light'
                                }`}
                        >
                            All Resources
                        </button>
                        <button
                            onClick={() => handleTypeFilter('MEETING_ROOM')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${filters.type === 'MEETING_ROOM'
                                ? 'bg-gia-blue-primary text-white shadow-md shadow-gia-blue-primary/20'
                                : 'bg-white text-gia-gray-dark border border-gia-gray-medium/30 hover:bg-gia-gray-light'
                                }`}
                        >
                            <Users className="w-4 h-4" /> Meeting Rooms
                        </button>
                        <button
                            onClick={() => handleTypeFilter('VEHICLE')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${filters.type === 'VEHICLE'
                                ? 'bg-gia-blue-primary text-white shadow-md shadow-gia-blue-primary/20'
                                : 'bg-white text-gia-gray-dark border border-gia-gray-medium/30 hover:bg-gia-gray-light'
                                }`}
                        >
                            <MapPin className="w-4 h-4" /> Vehicles
                        </button>
                    </div>
                </div>
            </div>

            {/* Resources Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {loading ? (
                    <div className=" grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="bg-white rounded-xl h-80 animate-pulse shadow-sm"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resources.map((resource) => (
                            <Link
                                key={resource.id}
                                to={`/resources/${resource.id}`}
                                className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gia-gray-light overflow-hidden flex flex-col"
                            >
                                <div className="relative h-48 overflow-hidden">
                                    <div className="absolute inset-0 bg-gia-blue-dark/10 group-hover:bg-transparent transition-colors z-10" />
                                    <img
                                        src={resource.imageUrl || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'}
                                        alt={resource.name}
                                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-3 right-3 z-20">
                                        <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-xs font-bold text-gia-blue-primary rounded-full shadow-sm">
                                            {resource.type === 'MEETING_ROOM' ? 'Room' : 'Vehicle'}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="text-lg font-bold text-gia-blue-dark group-hover:text-gia-blue-primary transition-colors mb-2">
                                        {resource.name}
                                    </h3>

                                    <div className="space-y-2 mb-4 flex-1">
                                        <div className="flex items-center gap-2 text-sm text-gia-gray-medium">
                                            <MapPin className="w-4 h-4 text-gia-blue-light" />
                                            <span>{resource.location}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gia-gray-medium">
                                            <Users className="w-4 h-4 text-gia-blue-light" />
                                            <span>Capacity: {resource.capacity} p.</span>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-gia-gray-light flex items-center justify-between">
                                        <span className="text-xs font-medium text-gia-accent-success bg-gia-accent-success/10 px-2 py-1 rounded">
                                            Available now
                                        </span>
                                        <span className="flex items-center gap-1 text-sm font-semibold text-gia-blue-primary group-hover:translate-x-1 transition-transform">
                                            Book Now <ArrowRight className="w-4 h-4" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && resources.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gia-gray-medium/30">
                        <Search className="w-12 h-12 text-gia-gray-medium mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gia-gray-dark">No resources found</h3>
                        <p className="text-gia-gray-medium">Try adjusting your search or filters</p>
                    </div>
                )}
            </div>
        </div>
    );
};
