import React, { useState, useEffect } from 'react';
import api from '../../api/mockApi';
import { FlaskConical, Clipboard, Save, Search, CheckCircle2, User, Clock, ChevronRight } from 'lucide-react';

const LabHome = () => {
    const [labOrders, setLabOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [result, setResult] = useState('');
    const [price, setPrice] = useState(0);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredOrders = labOrders.filter(o => o.patient_name.toLowerCase().includes(searchTerm.toLowerCase()));

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('http://localhost:5000/api/lab/pending');
            setLabOrders(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('http://localhost:5000/api/lab/update', {
                lab_order_id: selectedOrder.id,
                result,
                price: Number(price)
            });
            setSelectedOrder(null);
            setResult('');
            setPrice(0);
            fetchOrders();
            alert('Laboratory report submitted successfully.');
        } catch (err) {
            alert('Error submitting report');
        }
        setLoading(false);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)] overflow-hidden">
            {/* Pending List */}
            <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b bg-blue-600 text-white">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <FlaskConical size={24} />
                            <h2 className="text-lg font-bold tracking-tight">Accessioning</h2>
                        </div>
                        <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
                            {filteredOrders.length} New
                        </span>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={14} />
                        <input
                            type="text"
                            placeholder="Find Patient..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/10 border-none rounded-xl text-xs font-bold focus:bg-white focus:text-slate-800 transition-all outline-none text-white placeholder:text-white/40"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                    {filteredOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 text-gray-400 opacity-20">
                            <Search size={48} className="mb-4" />
                            <p className="text-sm font-bold uppercase tracking-widest">No matching tests</p>
                        </div>
                    ) : (
                        filteredOrders.map((order) => (
                            <div
                                key={order.id}
                                onClick={() => setSelectedOrder(order)}
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex justify-between items-start ${selectedOrder?.id === order.id
                                    ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                                    : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                                    }`}
                            >
                                <div className="space-y-1">
                                    <p className="font-bold text-gray-800 uppercase text-sm tracking-tight">{order.test_name}</p>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Patient: {order.patient_name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] font-black text-blue-600">ID #{order.id}</p>
                                    <p className="text-[8px] text-gray-400 font-bold mt-1 uppercase">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Results Terminal */}
            <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-6 border-b flex items-center gap-3 bg-gray-50/50">
                    <Clipboard className="text-blue-600" size={24} />
                    <h2 className="text-lg font-bold text-gray-800 tracking-tight">Diagnostic Reporting</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-8">
                    {selectedOrder ? (
                        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                            <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] text-blue-600 font-black mb-1 uppercase tracking-[.2em]">Sample Identification:</p>
                                    <p className="text-2xl font-black text-gray-800 tracking-tight">{selectedOrder.patient_name}</p>
                                    <p className="text-sm text-blue-700 font-bold mt-1 uppercase tracking-wider">{selectedOrder.test_name}</p>
                                </div>
                                <User className="text-blue-200" size={48} />
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Test Observations & Result Findings</label>
                                    <textarea
                                        required
                                        value={result}
                                        onChange={(e) => setResult(e.target.value)}
                                        placeholder="Record quantitative findings and clinical observations..."
                                        className="w-full p-6 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all font-medium text-gray-700 h-64 resize-none leading-relaxed"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Service Valuation (₹)</label>
                                        <input
                                            type="number"
                                            required
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-black text-gray-700 text-lg"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-4 bg-gray-800 text-white rounded-xl font-bold shadow-lg hover:bg-gray-900 transition-all flex items-center justify-center gap-3 uppercase tracking-[.3em] text-xs"
                                    >
                                        <CheckCircle2 size={18} />
                                        {loading ? 'Transmitting...' : 'Sign & Submit Report'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                            <div className="p-8 bg-gray-50 rounded-full">
                                <FlaskConical size={64} className="opacity-10" />
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-400 uppercase tracking-widest">Diagnostic Station</p>
                                <p className="text-sm mt-1 max-w-sm font-medium">Select a pending order from the list to begin clinical report compilation.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LabHome;
