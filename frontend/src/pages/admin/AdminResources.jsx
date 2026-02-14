import { useState, useEffect } from 'react';
import { resourceService } from '../../services/resourceService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Edit2, Trash2, Plus, MapPin, Users, Image as ImageIcon } from 'lucide-react';

export const AdminResources = () => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingResource, setEditingResource] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        type: 'MEETING_ROOM',
        description: '',
        capacity: 1,
        location: '',
        isActive: true
    });
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const data = await resourceService.getAllResources();
            setResources(data);
        } catch (error) {
            console.error('Failed to fetch resources:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (resource = null) => {
        if (resource) {
            setEditingResource(resource);
            setFormData({
                name: resource.name,
                type: resource.type,
                description: resource.description || '',
                capacity: resource.capacity,
                location: resource.location || '',
                isActive: resource.isActive
            });
            setImageFile(null); // Reset file on edit open
        } else {
            setEditingResource(null);
            setFormData({
                name: '',
                type: 'MEETING_ROOM',
                description: '',
                capacity: 1,
                location: '',
                isActive: true
            });
            setImageFile(null);
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                data.append(key, formData[key]);
            });

            if (imageFile) {
                data.append('image', imageFile);
            }

            // For update, we might want to keep existing image if no new file is selected.
            // The backend handles this: if req.file is present it updates, otherwise keeps old if imageUrl not sent?
            // Actually our backend logic for UPDATE:
            // if req.file -> finalImageUrl = new url
            // if imageUrl in body -> finalImageUrl = imageUrl
            // So if we don't send 'image' file, and we don't send 'imageUrl', it keeps existing?
            // Backend Controller:
            // ...(imageUrl !== undefined && { imageUrl }),
            // So if we don't append imageUrl to formData, it won't update it to null/undefined?
            // FormData will prevent sending undefined keys if we are careful.
            // But we iterate keys. So if formData.imageUrl is '', it sends ''.
            // We removed imageUrl from formData state (replaced with just file state for new uploads).
            // But for editing we might want to PRESERVE existing image.
            // Let's rely on backend logic: if we don't send 'image' file, nothing changes unless we explicitly want to clear it (not supported yet).

            // Note: axios automatically sets Content-Type to multipart/form-data when data is FormData

            if (editingResource) {
                await resourceService.updateResource(editingResource.id, data);
            } else {
                await resourceService.createResource(data);
            }
            setIsModalOpen(false);
            fetchResources(); // Refresh list
        } catch (error) {
            console.error('Failed to save resource:', error);
            alert('Failed to save resource. Please check input.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resource?')) return;

        try {
            await resourceService.deleteResource(id);
            fetchResources();
        } catch (error) {
            console.error('Failed to delete resource:', error);
            alert('Failed to delete resource. It may have active bookings.');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gia-blue-dark">Manage Resources</h1>
                    <p className="text-gia-gray-medium">Add, edit, or remove rooms and vehicles</p>
                </div>
                <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Resource
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resources.map(resource => (
                    <Card key={resource.id} className="overflow-hidden group h-full flex flex-col">
                        <div className="relative h-48 bg-gray-200">
                            <img
                                src={resource.imageUrl || 'https://via.placeholder.com/400x300'}
                                alt={resource.name}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => handleOpenModal(resource)}
                                    className="p-2 bg-white rounded-full shadow-md hover:bg-gia-blue-light/10 text-gia-blue-primary"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(resource.id)}
                                    className="p-2 bg-white rounded-full shadow-md hover:bg-red-50 text-red-500"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <span className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-xs font-bold rounded">
                                {resource.type}
                            </span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col">
                            <h3 className="font-bold text-lg text-gia-blue-dark mb-2">{resource.name}</h3>
                            <div className="space-y-2 mb-4 flex-1">
                                <div className="flex items-center gap-2 text-sm text-gia-gray-medium">
                                    <MapPin className="w-4 h-4" /> {resource.location}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gia-gray-medium">
                                    <Users className="w-4 h-4" /> Capacity: {resource.capacity}
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingResource ? 'Edit Resource' : 'Add New Resource'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Resource Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Boardroom A"
                    />

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gia-gray-dark">Type</label>
                        <select
                            name="type"
                            className="w-full px-4 py-2 border border-gia-gray-medium/30 rounded-lg focus:ring-2 focus:ring-gia-blue-primary"
                            value={formData.type}
                            onChange={handleChange}
                        >
                            <option value="MEETING_ROOM">Meeting Room</option>
                            <option value="VEHICLE">Vehicle</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="e.g. Floor 2"
                        />
                        <Input
                            label="Capacity"
                            type="number"
                            name="capacity"
                            value={formData.capacity}
                            onChange={handleChange}
                            min="1"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gia-gray-dark">Description</label>
                        <textarea
                            name="description"
                            className="w-full px-4 py-2 border border-gia-gray-medium/30 rounded-lg focus:ring-2 focus:ring-gia-blue-primary"
                            rows="3"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gia-gray-dark">Resource Image</label>
                        <div className="flex items-center gap-4">
                            <label className="flex-1 cursor-pointer">
                                <div className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gia-gray-medium/30 rounded-lg hover:bg-gia-gray-light/50 transition-colors">
                                    {imageFile ? (
                                        <div className="text-center">
                                            <p className="text-sm font-medium text-gia-blue-primary">{imageFile.name}</p>
                                            <p className="text-xs text-gia-gray-medium">Click to change</p>
                                        </div>
                                    ) : (
                                        <div className="text-center text-gia-gray-medium">
                                            <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">Click to upload image</p>
                                            <p className="text-xs opacity-70">JPG, PNG, GIF up to 5MB</p>
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => setImageFile(e.target.files[0])}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                        <input
                            type="checkbox"
                            id="isActive"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                            className="w-4 h-4 text-gia-blue-primary rounded focus:ring-gia-blue-primary border-gray-300"
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-gia-gray-dark">
                            Available for booking
                        </label>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit">{editingResource ? 'Save Changes' : 'Create Resource'}</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
