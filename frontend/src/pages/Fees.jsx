import { useState, useEffect, useRef } from 'react';
import { Plus, Search, Receipt, Printer } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Fees() {
    const [fees, setFees] = useState([]);
    const [students, setStudents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFeeForPrint, setSelectedFeeForPrint] = useState(null);

    const [formData, setFormData] = useState({
        student: '', amountPaid: '', paymentMode: 'Cash', remarks: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [feesRes, studentsRes] = await Promise.all([
                api.get('/fees'),
                api.get('/students')
            ]);
            setFees(feesRes.data);
            setStudents(studentsRes.data);
        } catch (error) {
            toast.error('Failed to load data');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/fees', {
                ...formData,
                paymentDate: new Date()
            });
            toast.success('Fee record added successfully');
            setFormData({ student: '', amountPaid: '', paymentMode: 'Cash', remarks: '' });
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add fee record');
        }
    };


    const handlePrint = (fee) => {
        setSelectedFeeForPrint(fee);
        setTimeout(() => {
            window.print();
        }, 100);
    };

    const filteredFees = fees.filter(fee =>
        fee.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fee.receiptNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Printable Receipt Template (Hidden in UI) */}
            <div className="hidden print:block fixed inset-0 bg-white z-[9999]">
                {selectedFeeForPrint && (
                    <div className="p-10 max-w-2xl mx-auto border-2 border-gray-100 rounded-xl">
                        <div className="text-center border-b-2 border-gray-100 pb-6 mb-6">
                            <h1 className="text-3xl font-black tracking-tighter text-gray-900 border-2 border-black inline-block px-4 py-1 mb-2">FEE RECEIPT</h1>
                            <p className="text-lg font-bold text-gray-700">STUDENT MANAGEMENT SYSTEM</p>
                            <p className="text-sm text-gray-500">Official Payment Confirmation</p>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Receipt Number</p>
                                <p className="text-sm font-mono font-bold text-gray-900">{selectedFeeForPrint.receiptNumber}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Payment Date</p>
                                <p className="text-sm font-bold text-gray-900">{format(new Date(selectedFeeForPrint.paymentDate), 'MMM dd, yyyy · hh:mm a')}</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-6 rounded-xl mb-8 border border-gray-100">
                            <div className="grid grid-cols-2 gap-y-4">
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Student Name</p>
                                    <p className="text-base font-bold text-gray-900">{selectedFeeForPrint.student?.name}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Student ID</p>
                                    <p className="text-base font-bold text-gray-900 font-mono">{selectedFeeForPrint.studentId || selectedFeeForPrint.student?.studentId}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Contact Number</p>
                                    <p className="text-base font-bold text-gray-900">{selectedFeeForPrint.student?.phone || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Amount Paid</p>
                                    <p className="text-xl font-black text-gray-900">₹{selectedFeeForPrint.amountPaid}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Payment Mode</p>
                                    <p className="text-base font-bold text-gray-900 uppercase">{selectedFeeForPrint.paymentMode}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mb-10">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Remarks</p>
                            <p className="text-sm text-gray-700 italic border-l-4 border-gray-200 pl-4">{selectedFeeForPrint.remarks || 'No additional remarks provided.'}</p>
                        </div>

                        <div className="flex justify-between items-end mt-20 pt-10 border-t border-gray-100">
                            <div className="text-[10px] text-gray-400">
                                This is a computer-generated receipt.
                            </div>
                            <div className="text-center w-40">
                                <div className="border-b border-gray-900 mb-2 h-10"></div>
                                <p className="text-[10px] font-bold text-gray-900 uppercase">Authorized Signature</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
                <div className="print:hidden">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Fee Collection</h1>
                    <p className="text-sm text-gray-500 mt-1">Record payments and view transaction history</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto print:hidden">
                    <div className="relative flex-1 sm:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by student or receipt..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                        />
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors shadow-sm whitespace-nowrap"
                    >
                        <Plus className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">Collect Fee</span>
                    </button>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex flex-col items-center justify-center z-50 p-4 backdrop-blur-sm print:hidden">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
                        <h2 className="text-xl font-bold mb-6 text-gray-900 border-b border-gray-100 pb-4">Record New Payment</h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Student</label>
                                <select
                                    required
                                    value={formData.student}
                                    onChange={e => setFormData({ ...formData, student: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white"
                                >
                                    <option value="">Select a student...</option>
                                    {students.map(s => (
                                        <option key={s._id} value={s._id}>{s.name} ({s.phone})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount Paid (₹)</label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={formData.amountPaid}
                                        onChange={e => setFormData({ ...formData, amountPaid: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Mode</label>
                                    <select
                                        value={formData.paymentMode}
                                        onChange={e => setFormData({ ...formData, paymentMode: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white"
                                    >
                                        <option value="Cash">Cash</option>
                                        <option value="Card">Card</option>
                                        <option value="UPI">UPI</option>
                                        <option value="Bank Transfer">Bank Transfer</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Remarks (Optional)</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    rows="2"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-sm">Save Record</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden print:hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-200">
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student ID</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student Profile</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount & Mode</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date Signed</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredFees.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center">
                                            <Receipt className="h-10 w-10 text-gray-300 mb-2" />
                                            <p className="text-sm font-medium text-gray-900">No payment records found</p>
                                            <p className="text-sm text-gray-500 mt-1">Collect fees to start seeing records here.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredFees.map((fee) => (
                                    <tr key={fee._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                                                    <Search className="h-4 w-4 text-indigo-600" />
                                                </div>
                                                <div className="text-sm font-bold text-gray-900 font-mono uppercase">
                                                    {fee.student?.studentId || 'N/A'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">{fee.student?.name || 'Unknown User'}</div>
                                            <div className="text-xs text-gray-500">{fee.student?.phone || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-gray-900">₹{fee.amountPaid}</div>
                                            <div className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-800 mt-1">
                                                {fee.paymentMode}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {format(new Date(fee.paymentDate), 'MMM dd, yyyy · hh:mm a')}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-right">
                                            <div className="flex justify-end gap-1">
                                                <button 
                                                    onClick={() => handlePrint(fee)}
                                                    className="text-gray-400 hover:text-indigo-600 p-2 hover:bg-indigo-50 rounded-lg transition-colors" 
                                                    title="Print Receipt"
                                                >
                                                    <Printer className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
