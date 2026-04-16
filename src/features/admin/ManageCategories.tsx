import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X,
  Tag,
  Search
} from 'lucide-react';
import { categoryService } from '../../services/category.service';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';

/**
 * @purpose Admin category management page
 * @author EduMaster Architect
 */
export const ManageCategories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch categories' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      await categoryService.createCategory({ name: newCategoryName });
      addToast({ type: 'success', message: 'Category created' });
      setNewCategoryName('');
      fetchCategories();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to create category' });
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    try {
      await categoryService.updateCategory(id, { name: editName });
      addToast({ type: 'success', message: 'Category updated' });
      setEditingId(null);
      fetchCategories();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to update category' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await categoryService.deleteCategory(id);
      addToast({ type: 'success', message: 'Category deleted' });
      fetchCategories();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to delete category' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
          Manage <span className="text-accent">Categories</span>
        </h1>
        <p className="text-slate-500 font-medium">Organize courses by creating and managing categories.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Create Form */}
        <div className="space-y-6">
          <div className="panel p-6">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Add New Category</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category Name</label>
                <input 
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Web Development"
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-3 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest shadow-lg shadow-blue-100"
              >
                <Plus className="h-4 w-4" />
                Create Category
              </button>
            </form>
          </div>
        </div>

        {/* Categories List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel overflow-hidden">
            <div className="panel-header">
              <h2 className="panel-title">Existing Categories</h2>
              <div className="badge bg-slate-100 text-slate-600 border-slate-200">{categories.length} Total</div>
            </div>
            <div className="divide-y divide-slate-50">
              {categories.map((cat) => (
                <div key={cat.id} className="p-4 flex items-center justify-between group hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-4 flex-grow">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 border border-slate-200">
                      <Tag className="h-5 w-5" />
                    </div>
                    {editingId === cat.id ? (
                      <input 
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-grow p-2 bg-white border border-accent rounded-lg outline-none font-bold text-slate-900"
                        autoFocus
                      />
                    ) : (
                      <span className="font-bold text-slate-900">{cat.name}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {editingId === cat.id ? (
                      <>
                        <button 
                          onClick={() => handleUpdate(cat.id)}
                          className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => setEditingId(null)}
                          className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          onClick={() => {
                            setEditingId(cat.id);
                            setEditName(cat.name);
                          }}
                          className="p-2 text-slate-400 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(cat.id)}
                          className="p-2 text-slate-400 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {categories.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No categories created yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageCategories;
