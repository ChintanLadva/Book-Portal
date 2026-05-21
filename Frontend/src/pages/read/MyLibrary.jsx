import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Library, BookOpen, Clock, Star, PlusCircle, ArrowRight, Search, LayoutGrid, Loader2, BookMarked, BookmarkPlus, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Swal from "sweetalert2";

const API_BASE = "http://localhost:5000";

const MyLibrary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [library, setLibrary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const handleResumeReading = (e, bookId) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/books/${bookId}`, { state: { openReader: true } });
  };


  const fetchLibrary = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/users/library`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setLibrary(data);
      }
    } catch (err) {
      console.error("Failed to fetch library:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLibrary();
    }
  }, [user]);

  const filteredLibrary = library.filter((item) => {
    const matchesSearch =
      item.bookId?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.bookId?.author.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === "all") return matchesSearch;
    return matchesSearch && item.status === activeTab;
  });

  const stats = [
    {
      label: "Currently Reading",
      value: `${library.filter(i => i.status === 'reading').length} Books`,
      icon: BookOpen,
      color: "bg-blue-500"
    },
    {
      label: "Completed",
      value: `${library.filter(i => i.status === 'completed').length} Books`,
      icon: Star,
      color: "bg-green-500"
    },
    {
      label: "Last Read",
      value: library.length > 0 ? new Date(Math.max(...library.map(i => new Date(i.lastRead)))).toLocaleDateString() : "Never",
      icon: Clock,
      color: "bg-purple-500"
    },
    {
      label: "Wishlist",
      value: `${library.filter(i => i.status === 'wishlist').length} Books`,
      icon: PlusCircle,
      color: "bg-orange-500"
    },
  ];

  const tabs = [
    { id: "all", label: "All Books", count: library.length },
    { id: "reading", label: "Reading", count: library.filter(i => i.status === 'reading').length },
    { id: "completed", label: "Completed", count: library.filter(i => i.status === 'completed').length },
    { id: "wishlist", label: "Wishlist", count: library.filter(i => i.status === 'wishlist').length },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 pt-8 pb-20 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-2"
          >
            <h1 className="text-3xl lg:text-4xl font-bold text-[#2A3B4C] libre-baskerville-branding">
              My Library
            </h1>
            <p className="text-gray-500 max-w-md">
              Manage your personal collection, track reading progress, and rediscover your favorite stories.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-4"
          >
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-golden transition-colors" />
              <input
                type="text"
                placeholder="Search your library..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-6 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-golden/20 focus:border-golden/30 w-full md:w-64 transition-all"
              />
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100/50 flex items-center gap-5"
            >
              <div className={`${stat.color} p-4 rounded-2xl shadow-lg shadow-${stat.color.split('-')[1]}-500/20`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{stat.label}</p>
                <h3 className="text-xl font-black text-gray-800">{stat.value}</h3>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Collection Tabs */}
        <div className="flex items-center gap-2 mb-8 bg-gray-100/50 p-1.5 rounded-2xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === tab.id
                ? "bg-white text-golden-dark shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                }`}
            >
              {tab.label}
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeTab === tab.id ? "bg-golden/10 text-golden-dark" : "bg-gray-200 text-gray-500"
                }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Books List Section */}
        <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100/50 min-h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#2A3B4C] libre-baskerville-branding">
              {searchQuery ? "Search Results" : tabs.find(t => t.id === activeTab)?.label}
            </h2>
            <Link to="/books" className="text-sm font-bold text-golden-dark hover:text-golden transition-colors flex items-center gap-2 group">
              Explore More Books <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-50/30 rounded-3xl border border-dashed border-gray-200">
              <Loader2 className="w-10 h-10 text-golden animate-spin mb-4" />
              <p className="text-gray-500 font-medium">Loading your library...</p>
            </div>
          ) : filteredLibrary.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredLibrary.map((item, idx) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="group relative bg-gray-50/50 rounded-[28px] p-5 border border-transparent hover:border-golden/10 hover:bg-white hover:shadow-2xl hover:shadow-golden/5 transition-all duration-500"
                >
                  <Link to={`/books/${item.bookId?._id}`} className="flex gap-5">
                    <div className="w-28 h-40 rounded-2xl overflow-hidden shadow-md flex-shrink-0 relative">
                      <img
                        src={item.bookId?.coverImage ? (item.bookId.coverImage.startsWith('http') ? item.bookId.coverImage : `${API_BASE}${item.bookId.coverImage}`) : "https://via.placeholder.com/150"}
                        alt={item.bookId?.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    </div>

                    <div className="flex flex-col justify-between py-1 flex-1">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800 line-clamp-1">{item.bookId?.title}</h3>
                        <p className="text-sm text-gray-500 font-medium mb-3">{item.bookId?.author}</p>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-400">
                            <span>
                              {item.lastPage && item.totalPages && item.totalPages > 0 ? `Page ${item.lastPage} of ${item.totalPages}` : "Progress"}
                            </span>
                            <span className="text-golden-dark">{item.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.progress}%` }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                              className="h-full bg-gradient-to-r from-golden-light to-golden-dark rounded-full"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 mb-1">
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          item.status === 'reading' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                          item.status === 'completed' ? 'bg-green-50 text-green-600 border border-green-100' :
                          'bg-orange-50 text-orange-600 border border-orange-100'
                        }`}>
                          {item.status === 'reading' ? '📖 Reading' : item.status === 'completed' ? '✅ Completed' : '🔖 Wishlist'}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase">
                          <Clock className="w-3 h-3" />
                          {new Date(item.lastRead).toLocaleDateString()}
                        </div>
                        <button
                          onClick={(e) => handleResumeReading(e, item.bookId?._id)}
                          className="p-2.5 bg-white shadow-sm border border-gray-100 rounded-xl text-golden-dark hover:bg-golden hover:text-white transition-all transform group-active:scale-95"
                          title="Resume Reading"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-50/30 rounded-3xl border border-dashed border-gray-200 text-center">
              <div className="p-5 bg-white rounded-2xl shadow-sm mb-4">
                <BookMarked className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">
                {searchQuery ? "No matching books found" : activeTab === 'all' ? "Your library is empty" : `No books in ${activeTab}`}
              </h3>
              <p className="text-gray-500 max-w-xs mb-6">
                Start your reading journey by adding books to your personal collection.
              </p>
              <Link to="/books" className="px-8 py-3 bg-golden text-white font-bold rounded-2xl shadow-lg shadow-golden/20 hover:shadow-golden/30 transition-all flex items-center gap-2">
                <PlusCircle className="w-5 h-5" /> Explore Books
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyLibrary;
