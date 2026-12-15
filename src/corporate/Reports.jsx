import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/CorporateTopBar';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';

// Heroicon SVG Components (inline)
// Using 20x20 (w-5 h-5) or 24x24 (w-6 h-6) as base, can be overridden by className
// Outline style by default, fill for some notification icons

const PlusIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const MagnifyingGlassIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

const ChevronDownIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const ChevronUpDownIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
    </svg>
);

const ArrowUpIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
    </svg>
);

const ArrowDownIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" />
    </svg>
);

const XMarkIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);

const EllipsisVerticalIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
    </svg>
);

const CheckCircleIconSolid = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.06 0l4.001-5.497Z" clipRule="evenodd" />
    </svg>
);

const ExclamationTriangleIconSolid = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
    </svg>
);

// Using Heroicons ArrowPath for loader, with animate-spin from Tailwind
const LoadingSpinnerIcon = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`${className} animate-spin`}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
    </svg>
);

const CheckIcon = ({ className = "h-5 w-5" }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className={className}
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 12.75l6 6 9-13.5"
        />
    </svg>
);




const REPORT_TYPES = [{name :'Payment History', value: 'payment-history'}, {name : 'Bin Request', value : 'smartbin-request'}, {name : 'Waste pickup', value : 'waste-pickup'}];

const selectedReportType = (report) => {
    switch(report){
        case 'Payment History':
            return 'payment-history';
        case 'Bin Request':
            return 'smartbin-request';
        case 'Waste pickup':
            return 'waste-pickup';
    };
};



const formatGenerationDate = (isoDateString) => {
    if (!isoDateString) return 'N/A';
    try {
        const date = new Date(isoDateString);
        const datePart = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
        const timePart = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        return `${datePart} @ ${timePart}`;
    } catch (e) {
        console.log(e)
        return 'Invalid Date';
    }
};

// const formatPeriod = (startDateString, endDateString) => {
//     if (!startDateString || !endDateString) return 'N/A';
//     try {
//         const startDate = new Date(startDateString);
//         const endDate = new Date(endDateString);
//         const start = startDate.toLocaleDateString('en-US', {
//             month: 'short',
//             day: '2-digit',
//         });
//         const end = endDate.toLocaleDateString('en-US', {
//             month: 'short',
//             day: '2-digit',
//         });

//         return (
//             <span className="inline-flex items-center gap-1">
//                 <span>{start}</span>
//                 <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     width="17"
//                     height="8"
//                     viewBox="0 0 17 8"
//                     fill="none"
//                     className="mx-1"
//                 >
//                     <path
//                         d="M12.875 0.875L16 4M16 4L12.875 7.125M16 4H1"
//                         stroke="#828282"
//                         strokeWidth="1.5"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                     />
//                 </svg>
//                 <span>{end}</span>
//             </span>
//         );
//     } catch (e) {
//         console.log(e);
//         return 'Invalid Period';
//     }
// };

// Main Component - Renamed to ReportsPage
const ReportsPage = () => {
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();


    const [notification, setNotification] = useState({ message: '', type: '', visible: false });

    const [searchTerm, setSearchTerm] = useState('');
    const [filterReportType, setFilterReportType] = useState('All');
    const [filterDate, setFilterDate] = useState('');

    const [sortConfig, setSortConfig] = useState({ key: 'generationDate', direction: 'descending' });

    const [newReportName, setNewReportName] = useState('');
    const [newReportType, setNewReportType] = useState('');
    const [newReportStartDate, setNewReportStartDate] = useState('');
    const [newReportEndDate, setNewReportEndDate] = useState('');

    
    const formatPeriodArrow = (periodObj) => {
        if (!periodObj || !periodObj.from || !periodObj.to) return 'N/A';
        const [fromDay, fromMonth] = periodObj.from.split('/');
        const [toDay, toMonth] = periodObj.to.split('/');
        const fromDate = new Date(2025, parseInt(fromMonth, 10) - 1, parseInt(fromDay, 10)); // Year is arbitrary
        const toDate = new Date(2025, parseInt(toMonth, 10) - 1, parseInt(toDay, 10));
        const fromStr = `${fromDate.toLocaleString('en-US', { month: 'short' })} ${fromDay}`;
        const toStr = `${toDate.toLocaleString('en-US', { month: 'short' })} ${toDay}`;
        return (
            <span className="inline-flex items-center gap-1">
                <span>{fromStr}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="8" viewBox="0 0 17 8" fill="none" className="mx-1">
                    <path d="M12.875 0.875L16 4M16 4L12.875 7.125M16 4H1" stroke="#828282" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{toStr}</span>
            </span>
        );
    };
    const fetchReportsAPI = async() =>{
        setIsLoading(true);
        try {
            const { data } = await api.get(`/corporate/reports`);
            if(data.success){
                const reportsArray = data.data?.reports || data.data || [];
                const reportList = reportsArray.map((item) => ({                    
                    id : item._id,
                    reportType : item.type,
                    reportTitle : item.reportName,
                    period : formatPeriodArrow(item.period),
                    generationDate : item.createdAt
                }));
                setReports(reportList);
            }
        } catch (error) {
            console.error("Error fetching reports:", error);
        } finally {
            setIsLoading(false);
        }
    }
    useEffect(() => {
        fetchReportsAPI();
    }, []);

    const showNotification = (message, type) => {
        setNotification({ message, type, visible: true });
        setTimeout(() => {
            setNotification({ message: '', type: '', visible: false });
        }, 3000);
    };

    const processedReports = useMemo(() => {
        let filtered = [...reports];
        if (searchTerm) {
            filtered = filtered.filter(report =>
                report.reportTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                report.reportType.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (filterReportType !== 'All') {
            filtered = filtered.filter(report => report.reportType === filterReportType);
        }
        if (filterDate) {
            filtered = filtered.filter(report =>
                formatGenerationDate(report.generationDate).toLowerCase().includes(filterDate.toLowerCase())
            );
        }
        if (sortConfig.key) {
            filtered.sort((a, b) => {
                let valA = a[sortConfig.key];
                let valB = b[sortConfig.key];
                if (sortConfig.key === 'generationDate' || sortConfig.key === 'periodStart' || sortConfig.key === 'periodEnd') {
                    valA = new Date(valA);
                    valB = new Date(valB);
                }
                if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [reports, searchTerm, filterReportType, filterDate, sortConfig]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleOpenModal = () => {
        setNewReportName('');
        setNewReportType('');
        setNewReportStartDate('');
        setNewReportEndDate('');
        setIsModalOpen(true);
    };
    const handleCloseModal = () => setIsModalOpen(false);

    const formatPeriod = (startDate, endDate) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const result = `${start.toLocaleDateString('en-US', { month: 'long' })} ${start.toLocaleDateString('en-US', { day: '2-digit' })} - ${end.toLocaleDateString('en-US', { month: 'long' })} ${end.toLocaleDateString('en-US', { day: '2-digit' })}`;
        return result;
    }



    const handleGenerateReportSubmit = async (e) => {
        e.preventDefault();
        if (!newReportName || !newReportType || !newReportStartDate || !newReportEndDate) {
            showNotification('Please fill all fields in the report form.', 'error');
            return;
        }
        if (new Date(newReportStartDate) > new Date(newReportEndDate)) {
            showNotification('Start date cannot be after end date.', 'error');
            return;
        }
        
        setIsGeneratingReport(true);
        const selectedType = selectedReportType(newReportType);

        try {
            const { data } = await api.post('/corporate/reports',{
                reportName : newReportName,
                type : selectedType,
                startDate : newReportStartDate,
                endDate : newReportEndDate
            })
            if (data.success) {
                // Update reports list by re-fetching or adding locally
                // For this simulation, we'll add locally and assume the API updated the source
                showNotification(data.message || 'Report generated successfully!', 'success');
                handleCloseModal();
                const reportObject = data.data.id;
               if(selectedType == 'smartbin-request'){
                    localStorage.setItem('binreport', JSON.stringify(reportObject));
                    navigate('/smartbinreport');                    
               }
               else if(selectedType == 'waste-pickup'){
                    localStorage.setItem('wastereport', JSON.stringify(reportObject));
                    navigate('/wastereport');                    
               }
               else if(selectedType == 'payment-history'){
                    localStorage.setItem('paymentHistory', JSON.stringify(reportObject));
                    navigate('/payment-report');                    
               }
               
            } else {
                showNotification(data.message || 'Failed to generate report.', 'error');
            }
        } catch (error) {
            showNotification(error.message || 'An error occurred while generating the report.', 'error');
        } finally {
            setIsGeneratingReport(false);
            fetchReportsAPI();
        }
    };

    const SortIcon = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) {
            return <ChevronUpDownIcon className="ml-1 h-4 w-4 text-zinc-400" />;
        }
        if (sortConfig.direction === 'ascending') {
            return <ArrowUpIcon className="ml-1 h-4 w-4 text-green-700" />;
        }
        return <ArrowDownIcon className="ml-1 h-4 w-4 text-green-700" />;
    };

    const tableHeaders = [
        { key: 'reportTitle', label: 'Report Title' },
        { key: 'generationDate', label: 'Generation Date' },
        { key: 'period', label: 'Period' },
        { key: 'reportType', label: 'Report Type' },
    ];

    const [rowActionModal, setRowActionModal] = useState(false);
    const [currentDataId, setCurrentDataId] = useState({});
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
    const modalRef = useRef();

    const handleRowAction = (event, appId, reportType) => {
        event.stopPropagation();
        if (rowActionModal && currentDataId.id === appId) {
            setRowActionModal(false);
            return;
        }
        const rect = event.currentTarget.getBoundingClientRect();
        const menuWidth = 160;
        const menuHeight = 56;
        const openUpwards = rect.bottom + menuHeight + 12 > window.innerHeight;
        const top = openUpwards ? rect.top - menuHeight - 6 : rect.bottom + 6;
        const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));

        setMenuPosition({ top, left });
        setCurrentDataId({ id: appId, type: reportType });
        setRowActionModal(true);
    };

    useEffect(() => {
        function handleClickOutside(event) {
            if (rowActionModal && modalRef.current && !modalRef.current.contains(event.target)) {
                setRowActionModal(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [rowActionModal]);

    const handleReportView = () => {
         const reportObject = currentDataId.id;
         const reportType = currentDataId.type;
        if(reportType == 'smartbin-request'){
            localStorage.setItem('binreport', JSON.stringify(reportObject));
            navigate('/smartbinreport');                    
        }
        else if(reportType == 'waste-pickup'){
            localStorage.setItem('wastereport', JSON.stringify(reportObject));
            navigate('/wastereport');                    
        }
        else if(reportType == 'payment-history'){
            localStorage.setItem('paymentHistory', JSON.stringify(reportObject));
            navigate('/payment-report');                    
        }
        setCurrentDataId({});
        setRowActionModal(false);
    }

    return (

        <div>
            <div className="flex sans h-screen">
                <Sidebar addkey="1" />
                <div className="flex-1 bg-zinc-100 min-h-screen overflow-y-auto">
                    <Topbar />
                    <div className="bg-zinc-100 font-sans">
                        <main className="p-4 md:px-4">

                            <div className=" p-4 md:p-8 font-sans">
                                {notification.visible && (
                                    <div className={`fixed top-5 right-5 z-50 p-4 rounded-md shadow-lg text-white flex items-center space-x-2
          ${notification.type === 'success' ? 'bg-green-700' : 'bg-red-500'}`}
                                    >
                                        {notification.type === 'success' ? <CheckCircleIconSolid className="h-5 w-5" /> : <ExclamationTriangleIconSolid className="h-5 w-5" />}
                                        <span>{notification.message}</span>
                                        <button onClick={() => setNotification({ ...notification, visible: false })} className="ml-auto">
                                            <XMarkIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                )}

                                <header className="mb-6 flex flex-col sm:flex-row justify-between items-center">
                                    <div>
                                        <h1 className="text-2xl md:text-3xl font-semibold text-zinc-800">Reports</h1>
                                        <p className="text-zinc-500 text-lg font-light">Generate comprehensive reports to view your activities</p>
                                    </div>
                                    {processedReports.length > 0 && (<button
                                        onClick={handleOpenModal}
                                        className="mt-4 sm:mt-0 bg-green-700 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md flex items-center transition duration-150 ease-in-out"
                                    >
                                        <PlusIcon className="mr-2 h-5 w-5" />
                                        Generate Report
                                    </button>)}
                                </header>

                                <div className="mb-6   rounded-lg ">
                                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                                        <div className="relative flex-grow md:max-w-xs">
                                            <input
                                                type="text"
                                                placeholder="Search here..."
                                                className="w-full p-2 pl-10 border border-zinc-300  bg-white rounded-lg focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700  "
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-zinc-400" />
                                        </div>

                                        <div className="flex items-center text-sm text-zinc-600 md:ml-auto">Filter by:</div>

                                        <div className="relative">
                                            <select
                                                className="w-full md:w-auto p-2 pr-8 border border-zinc-300 text-zinc-700 text-sm rounded-lg appearance-none focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700 bg-white "
                                                value={filterReportType}
                                                onChange={(e) => setFilterReportType(e.target.value)}
                                            >
                                                <option value="All">Report Types</option>
                                                {REPORT_TYPES.map(type => (
                                                    <option key={type.name} value={type.value}>{type.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                                        </div>

                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="Filter by Date"
                                                className="w-full md:w-auto p-2 text-sm border border-zinc-300 bg-white rounded-lg focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700 "
                                                value={filterDate}
                                                onChange={(e) => setFilterDate(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="  overflow-x-auto">
                                    <h2 className="text-lg font-semibold text-zinc-700 p-4 ">All Reports</h2>
                                    {isLoading ? (
                                        <div className="p-6 text-center text-zinc-500 flex items-center justify-center">
                                            <LoadingSpinnerIcon className="h-6 w-6 mr-2" /> Loading reports...
                                        </div>
                                    ) : processedReports.length === 0 ? (


                                        <div className="flex flex-col justify-center items-center mt-20">

                                            <div className="max-w-xl w-full flex flex-col items-center justify-center text-center">
                                                <h2 className="text-xl mb-1 sans">No Reports to show</h2>
                                                <p className="text-zinc-400  mt-2 font-light">
                                                    There are no reports to show

                                                </p>

                                                <button
                                                    onClick={handleOpenModal}

                                                    className=" text-zinc-600 pointer lg:w-1/2 rounded-xl text-lg mb-6 flex flex-row items-center font-light justify-center p-3"
                                                >
                                                    <PlusIcon className="mr-2 h-5 w-5" />
                                                    Generate Report
                                                </button>
                                            </div>

                                        </div>
                                    ) : (
                                        <div className='bg-white rounded-2xl p-2 md:p-4'>
                                            <table className="w-full min-w-[700px] bg-white">
                                                <thead className="border-b border-zinc-200">
                                                    <tr>
                                                        <th className="lg:p-6 p-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider w-12">S/N</th>
                                                        {tableHeaders.map(header => (
                                                            <th
                                                                key={header.key}
                                                                className="lg:p-6 p-3 text-left text-sm font-medium text-zinc-500 uppercase tracking-wider cursor-pointer hover:bg-zinc-50"
                                                                onClick={() => header.key !== 'period' && requestSort(header.key)}
                                                            >
                                                                <div className="flex items-center">
                                                                    {header.label}
                                                                    {header.key !== 'period' && <SortIcon columnKey={header.key} />}
                                                                </div>
                                                            </th>
                                                        ))}
                                                        <th className="lg:p-6 p-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-zinc-200">
                                                    {processedReports.map((report, index) => (
                                                        <tr key={report.id} className="hover:bg-zinc-50 transition-colors duration-150">
                                                            <td className="lg:p-6 p-3 text-sm text-zinc-500">{index + 1}.</td>
                                                            <td className="lg:p-6 p-3 text-sm text-zinc-900 whitespace-nowrap">{report.reportTitle}</td>
                                                            <td className="lg:p-6 p-3 text-sm text-zinc-500 whitespace-nowrap">{formatGenerationDate(report.generationDate)}</td>
                                                            <td className="lg:p-6 p-3 text-sm text-zinc-500 whitespace-nowrap">{report.period}</td>
                                                            <td className="lg:p-6 p-3 text-sm text-zinc-500 whitespace-nowrap">
                                                                {/* <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${report.reportType === 'Payment History' ? 'bg-green-100 text-green-800' :
                                                report.reportType === 'Bin Request' ? 'bg-green-100 text-green-800' :
                                                    'bg-yellow-100 text-yellow-800'}`}>
                                            {report.reportType}
                                        </span> */}
                                                                <span>
                                                                    {report.reportType}
                                                                </span>
                                                            </td>
                                                            <td className="lg:p-6 p-3 text-sm text-zinc-500 whitespace-nowrap">
                                                                <button
                                                                    onMouseDown={(e) => e.stopPropagation()}
                                                                    onClick={(e) => handleRowAction(e, report.id, report.reportType)}
                                                                    type="button"
                                                                    className="p-1 text-zinc-500 hover:text-zinc-700"
                                                                >
                                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
                                                                    </svg>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {rowActionModal && createPortal(
                                    <div
                                        ref={modalRef}
                                        className="fixed z-50 bg-white border border-zinc-200 rounded-xl shadow-xl py-2 px-1"
                                        style={{ top: menuPosition.top, left: menuPosition.left, minWidth: 160 }}
                                    >
                                        <button
                                            type="button"
                                            onClick={handleReportView}
                                            className="w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 rounded-lg cursor-pointer font-medium"
                                        >
                                            View
                                        </button>
                                    </div>,
                                    document.body
                                )}

                                {isModalOpen && (
                                    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-40 transition-opacity duration-300 ease-in-out">
                                        <div className="bg-white rounded-2xl shadow-xl px-8 py-12 w-full max-w-xl max-h-[90vh] overflow-y-auto">
                                            <div className="flex justify-between items-center mb-10 ">
                                                <h3 className="text-2xl font-semibold text-zinc-800">Generate Report</h3>
                                                <button onClick={handleCloseModal} className="text-zinc-400 hover:text-zinc-600">
                                                    <XMarkIcon className="h-6 w-6" />
                                                </button>
                                            </div>
                                            <form onSubmit={handleGenerateReportSubmit}>
                                                <div className="mb-4">
                                                    <label htmlFor="reportName" className="block text-sm font-medium text-zinc-700 mb-1">Report name</label>
                                                    <input
                                                        type="text"
                                                        id="reportName"
                                                        value={newReportName}
                                                        onChange={(e) => setNewReportName(e.target.value)}
                                                        placeholder="My Custom Report"
                                                        className="w-full lg:p-4 p-2 border border-zinc-300 rounded-2xl focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700"
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-4">
                                                    <label htmlFor="reportType" className="block text-sm font-medium text-zinc-700 mb-1">Report type</label>
                                                    <div className="relative">
                                                        <div className="relative inline-block w-full">
                                                            <button
                                                                type="button"
                                                                className={`w-full lg:p-4 p-2 pr-8 border border-zinc-300 rounded-2xl appearance-none focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700 bg-white text-left flex justify-between items-center ${!newReportType ? 'text-zinc-400' : 'text-zinc-900'
                                                                    }`}
                                                                onClick={() => setIsOpen(!isOpen)}
                                                                aria-haspopup="listbox"
                                                                aria-expanded={isOpen}
                                                            >
                                                                {newReportType !== '' ? newReportType : "Select report type"}
                                                                <ChevronDownIcon className={`h-4 w-4 text-zinc-400 transform ${isOpen ? 'rotate-180' : ''}`} />
                                                            </button>

                                                            {isOpen && (
                                                                <ul
                                                                    className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none"
                                                                    role="listbox"
                                                                    tabIndex={-1}
                                                                >

                                                                    {REPORT_TYPES.map((type) => (
                                                                        <li
                                                                            key={type.name}
                                                                            className="text-zinc-900 cursor-default select-none relative py-2 pl-3 pr-9 hover:bg-zinc-50"
                                                                            role="option"
                                                                            onClick={() => {
                                                                                setNewReportType(type.name);
                                                                                setIsOpen(false);
                                                                            }}
                                                                        >
                                                                            <span className="block truncate">{type.name}</span>
                                                                            {newReportType === type.name && (
                                                                                <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-green-600">
                                                                                    <CheckIcon className="h-5 w-5" />
                                                                                </span>
                                                                            )}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-1 gap-4 mb-6">
                                                    <div>
                                                        <label htmlFor="startDate" className="block text-sm font-medium text-zinc-700 mb-1">Start Date</label>
                                                        <input
                                                            type="date"
                                                            id="startDate"
                                                            value={newReportStartDate}
                                                            onChange={(e) => setNewReportStartDate(e.target.value)}
                                                            className="w-full lg:p-4 p-2 border border-zinc-300 rounded-2xl focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700"
                                                            required
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor="endDate" className="block text-sm font-medium text-zinc-700 mb-1">End Date</label>
                                                        <input
                                                            type="date"
                                                            id="endDate"
                                                            value={newReportEndDate}
                                                            onChange={(e) => setNewReportEndDate(e.target.value)}
                                                            className="w-full lg:p-4 p-2 border border-zinc-300 rounded-2xl focus:ring focus:outline-none focus:ring-green-700 focus:border-green-700"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex justify-end">

                                                    <button
                                                        type="submit"
                                                        className="bg-green-700 hover:bg-green-600 text-white text-lg p-4 w-full  rounded-lg shadow-md flex items-center justify-center transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed min-w-[150px]"
                                                        disabled={isGeneratingReport}
                                                    >
                                                        {isGeneratingReport ? (
                                                            <>
                                                                <LoadingSpinnerIcon className="h-5 w-5 mr-2" />
                                                                Generating...
                                                            </>
                                                        ) : (
                                                            'Generate report'
                                                        )}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                )}
                               
                            </div>



                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsPage; // Renamed export
