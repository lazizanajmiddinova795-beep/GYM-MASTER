import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { t, type Language } from '../services/translations';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
  theme: string;
  setTheme: (t: string) => void;
  font: string;
  setFont: (f: string) => void;
  language: Language;
  setLanguage: (l: any) => void;
}

export default function AdminDashboard({
  user,
  onLogout,
  theme,
  setTheme,
  font,
  setFont,
  language,
  setLanguage
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [stats, setStats] = useState<any>({
    totalClients: 0,
    totalTrainers: 0,
    activeMemberships: 0,
    totalRevenue: 0,
  });
  const [users, setUsers] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [memberships, setMemberships] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  
  // Modals status
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  
  // User Form fields
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uPass, setUPass] = useState('');
  const [uRole, setURole] = useState('client');
  const [uBirth, setUBirth] = useState('');
  const [uGender, setUGender] = useState('male');
  
  // Membership Form fields
  const [mModalOpen, setMModalOpen] = useState(false);
  const [editingMembership, setEditingMembership] = useState<any>(null);
  const [mName, setMName] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mDuration, setMDuration] = useState('30');
  const [mPrice, setMPrice] = useState('300000');
  const [mFeatures, setMFeatures] = useState('');

  // Notifications
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');

  // CRM & Notifications Center States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  
  // Lead Modal & Form States
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [lName, setLName] = useState('');
  const [lPhone, setLPhone] = useState('');
  const [lEmail, setLEmail] = useState('');
  const [lSource, setLSource] = useState('Instagram');
  const [lStatus, setLStatus] = useState('new');
  const [lNotes, setLNotes] = useState('');
  const [lAssigned, setLAssigned] = useState('');

  // Broadcast Notification Form
  const [bTitle, setBTitle] = useState('');
  const [bMessage, setBMessage] = useState('');

  // Groups Management States
  const [groups, setGroups] = useState<any[]>([]);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  const [gName, setGName] = useState('');
  const [gSchedule, setGSchedule] = useState('');
  const [gTrainerId, setGTrainerId] = useState('');
  const [gClientIds, setGClientIds] = useState<string[]>([]);

  // Finance Sub-tab & Expenses States
  // Redesigned Finance States
  const [financeSubTab, setFinanceSubTab] = useState('transactions'); // 'transactions' or 'reports'
  const [transactionType, setTransactionType] = useState('income'); // 'income' or 'expenses'
  const [reportsTab, setReportsTab] = useState('expensesList'); // 'expensesList' or 'staffSalaries'
  const [trainerFinanceStats, setTrainerFinanceStats] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [exAmount, setExAmount] = useState('');
  const [exCategory, setExCategory] = useState('Rent');
  const [exDescription, setExDescription] = useState('');
  const [exDate, setExDate] = useState('');

  // Clients Tab States
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [clientSearch, setClientSearch] = useState('');

  // Staff Tab States
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [staffSearch, setStaffSearch] = useState('');

  // Staff Form fields (for trainers)
  const [tSpecialization, setTSpecialization] = useState('');
  const [tExperienceYears, setTExperienceYears] = useState('0');
  const [tEducation, setTEducation] = useState('');
  const [tCertifications, setTCertifications] = useState('');
  const [tPricePerHour, setTPricePerHour] = useState('0');
  const [tIsAvailable, setTIsAvailable] = useState(true);

  // Suppliers & Contracts States
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [suppliersSubTab, setSuppliersSubTab] = useState('list'); // 'list' | 'contracts'
  const [supplierSearch, setSupplierSearch] = useState('');
  const [contractSearch, setContractSearch] = useState('');
  
  // Modals status
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [contractModalOpen, setContractModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<any>(null);
  const [editingContract, setEditingContract] = useState<any>(null);

  // Supplier Form fields
  const [supName, setSupName] = useState('');
  const [supPerson, setSupPerson] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supAddress, setSupAddress] = useState('');

  // Contract Form fields
  const [conSupplierId, setConSupplierId] = useState('');
  const [conTitle, setConTitle] = useState('');
  const [conNumber, setConNumber] = useState('');
  const [conAmount, setConAmount] = useState('0');
  const [conStart, setConStart] = useState('');
  const [conEnd, setConEnd] = useState('');
  const [conStatus, setConStatus] = useState('active'); // active, terminated, completed
  const [conDetails, setConDetails] = useState('');

  // Client CRM & Contracts & AI states
  const [clientDetailSubTab, setClientDetailSubTab] = useState('info'); // 'info' | 'contracts' | 'crm'
  const [clientContractModalOpen, setClientContractModalOpen] = useState(false);
  const [ccTitle, setCcTitle] = useState('');
  const [ccNumber, setCcNumber] = useState('');
  const [ccAmount, setCcAmount] = useState('0');
  const [ccStart, setCcStart] = useState('');
  const [ccEnd, setCcEnd] = useState('');
  const [ccStatus, setCcStatus] = useState('active');
  const [ccDetails, setCcDetails] = useState('');

  const [aiTemplate, setAiTemplate] = useState('payment_delay');
  const [aiChannel, setAiChannel] = useState('Telegram');
  const [aiText, setAiText] = useState('');
  const [aiCustomNotes, setAiCustomNotes] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  
  // CRM indicators & leaderboards
  const [crmSubTab, setCrmSubTab] = useState('pipeline'); // 'pipeline' | 'stats' | 'leaderboard'
  const [crmStats, setCrmStats] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // Client CRUD states
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [clFullName, setClFullName] = useState('');
  const [clEmail, setClEmail] = useState('');
  const [clPhone, setClPhone] = useState('');
  const [clPassword, setClPassword] = useState('');
  const [clBirth, setClBirth] = useState('');
  const [clGender, setClGender] = useState('male');
  const [clGoal, setClGoal] = useState('');
  const [clHeight, setClHeight] = useState('');
  const [clWeight, setClWeight] = useState('');
  const [clEmergency, setClEmergency] = useState('');
  const [clMedical, setClMedical] = useState('');

  const getTrainerName = (trainerId: string) => {
    const tr = trainers.find(t => t.id === trainerId);
    return tr ? tr.user?.fullName : '';
  };

  const showNotification = (msg: string, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 4000);
  };

  const loadStats = async () => {
    try {
      const res = await api.admin.getDashboardStats();
      if (res.success) setStats(res.data);
    } catch (err) {}
  };

  const loadUsers = async () => {
    try {
      const res = await api.admin.getUsers();
      if (res.success) setUsers(res.data);
    } catch (err) {}
  };

  const loadSuppliers = async () => {
    try {
      const res = await api.admin.getSuppliers();
      if (res.success) setSuppliers(res.data);
    } catch (err) {}
  };

  const loadContracts = async () => {
    try {
      const res = await api.admin.getContracts();
      if (res.success) setContracts(res.data);
    } catch (err) {}
  };

  const loadTrainers = async () => {
    try {
      const res = await api.admin.getTrainers();
      if (res.success) setTrainers(res.data);
    } catch (err) {}
  };

  const loadMemberships = async () => {
    try {
      const res = await api.admin.getMemberships();
      if (res.success) setMemberships(res.data);
    } catch (err) {}
  };

  const loadPayments = async () => {
    try {
      const res = await api.admin.getPayments();
      if (res.success) setPayments(res.data);
    } catch (err) {}
  };

  const loadNotifications = async () => {
    try {
      const res = await api.crm.getNotifications();
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n: any) => !n.isRead).length);
      }
    } catch (err) {}
  };

  const loadLeads = async () => {
    try {
      const res = await api.crm.getLeads();
      if (res.success) setLeads(res.data);
    } catch (err) {}
  };

  const loadFeedbacks = async () => {
    try {
      const res = await api.crm.getFeedbacks();
      if (res.success) setFeedbacks(res.data);
    } catch (err) {}
  };

  const loadCrmStats = async () => {
    try {
      const res = await api.crm.getCrmStats();
      if (res.success) setCrmStats(res.data);
    } catch (err) {}
  };

  const loadLeaderboard = async () => {
    try {
      const res = await api.crm.getGamificationLeaderboard();
      if (res.success) setLeaderboard(res.data);
    } catch (err) {}
  };

  const handleMarkRead = async (id: string) => {
    try {
      const res = await api.crm.markNotificationRead(id);
      if (res.success) {
        loadNotifications();
      }
    } catch (err) {}
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLead) {
        const res = await api.crm.updateLead(editingLead.id, {
          fullName: lName,
          phone: lPhone,
          email: lEmail,
          source: lSource,
          status: lStatus,
          notes: lNotes,
          assignedTo: lAssigned,
        });
        if (res.success) {
          showNotification('Lid muvaffaqiyatli yangilandi!');
          loadLeads();
          setLeadModalOpen(false);
        }
      } else {
        const res = await api.crm.createLead({
          fullName: lName,
          phone: lPhone,
          email: lEmail,
          source: lSource,
          status: lStatus,
          notes: lNotes,
          assignedTo: lAssigned,
        });
        if (res.success) {
          showNotification('Lid muvaffaqiyatli qo\'shildi!');
          loadLeads();
          setLeadModalOpen(false);
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Lidni saqlashda xatolik yuz berdi', 'danger');
    }
  };

  const openEditLead = (ld: any) => {
    setEditingLead(ld);
    setLName(ld.fullName);
    setLPhone(ld.phone);
    setLEmail(ld.email || '');
    setLSource(ld.source);
    setLStatus(ld.status);
    setLNotes(ld.notes || '');
    setLAssigned(ld.assignedTo || '');
    setLeadModalOpen(true);
  };

  const openCreateLead = () => {
    setEditingLead(null);
    setLName('');
    setLPhone('');
    setLEmail('');
    setLSource('Instagram');
    setLStatus('new');
    setLNotes('');
    setLAssigned('');
    setLeadModalOpen(true);
  };

  const handleDeleteLead = async (id: string) => {
    if (window.confirm('Ushbu lidni o\'chirib tashlamoqchimisiz?')) {
      try {
        const res = await api.crm.deleteLead(id);
        if (res.success) {
          showNotification('Lid o\'chirildi');
          loadLeads();
        }
      } catch (err: any) {
        showNotification(err.message || 'Lidni o\'chirishda xatolik', 'danger');
      }
    }
  };

  const handleUpdateLeadStatus = async (ld: any, newStatus: string) => {
    try {
      const res = await api.crm.updateLead(ld.id, {
        ...ld,
        status: newStatus,
      });
      if (res.success) {
        showNotification('Lid statusi yangilandi!');
        loadLeads();
      }
    } catch (err: any) {
      showNotification(err.message || 'Statusni yangilashda xatolik', 'danger');
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.crm.sendBroadcast({
        title: bTitle,
        message: bMessage,
        type: 'system_announcement',
      });
      if (res.success) {
        showNotification('E\'lon yuborildi!');
        setBTitle('');
        setBMessage('');
        loadNotifications();
      }
    } catch (err: any) {
      showNotification(err.message || 'E\'lon yuborishda xatolik yuz berdi', 'danger');
    }
  };

  const loadGroups = async () => {
    try {
      const res = await api.admin.getGroups();
      if (res.success) setGroups(res.data);
    } catch (err) {}
  };

  const loadExpenses = async () => {
    try {
      const res = await api.admin.getExpenses();
      if (res.success) setExpenses(res.data);
    } catch (err) {}
  };

  const loadTrainerFinanceStats = async () => {
    try {
      const res = await api.admin.getTrainerFinanceStats();
      if (res.success) setTrainerFinanceStats(res.data);
    } catch (err) {}
  };

  const openCreateGroup = () => {
    setEditingGroup(null);
    setGName('');
    setGSchedule('');
    setGTrainerId('');
    setGClientIds([]);
    setGroupModalOpen(true);
  };

  const openEditGroup = (grp: any) => {
    setEditingGroup(grp);
    setGName(grp.name);
    setGSchedule(grp.schedule);
    setGTrainerId(grp.trainerId);
    setGClientIds(grp.clients?.map((c: any) => c.id) || []);
    setGroupModalOpen(true);
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGroup) {
        const res = await api.admin.updateGroup(editingGroup.id, {
          name: gName,
          schedule: gSchedule,
          trainerId: gTrainerId,
          clientIds: gClientIds,
        });
        if (res.success) {
          showNotification('Guruh muvaffaqiyatli yangilandi!');
          loadGroups();
          setGroupModalOpen(false);
        }
      } else {
        const res = await api.admin.createGroup({
          name: gName,
          schedule: gSchedule,
          trainerId: gTrainerId,
          clientIds: gClientIds,
        });
        if (res.success) {
          showNotification('Guruh muvaffaqiyatli qo\'shildi!');
          loadGroups();
          setGroupModalOpen(false);
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik yuz berdi', 'danger');
    }
  };

  const handleDeleteGroup = async (id: string) => {
    if (window.confirm('Haqiqatdan ham ushbu guruhni o\'chirmoqchimisiz?')) {
      try {
        const res = await api.admin.deleteGroup(id);
        if (res.success) {
          showNotification('Guruh o\'chirildi');
          loadGroups();
        }
      } catch (err: any) {
        showNotification(err.message || 'Xatolik yuz berdi', 'danger');
      }
    }
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.admin.createExpense({
        amount: Number(exAmount),
        category: exCategory,
        description: exDescription,
        expenseDate: exDate || undefined,
      });
      if (res.success) {
        showNotification('Chiqim muvaffaqiyatli qo\'shildi!');
        loadExpenses();
        setExpenseModalOpen(false);
        setExAmount('');
        setExCategory('Rent');
        setExDescription('');
        setExDate('');
        loadStats();
      }
    } catch (err: any) {
      showNotification(err.message || 'Chiqim qo\'shishda xatolik yuz berdi', 'danger');
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm('Ushbu chiqimni o\'chirmoqchimisiz?')) {
      try {
        const res = await api.admin.deleteExpense(id);
        if (res.success) {
          showNotification('Chiqim o\'chirildi');
          loadExpenses();
          loadStats();
        }
      } catch (err: any) {
        showNotification(err.message || 'Chiqimni o\'chirishda xatolik yuz berdi', 'danger');
      }
    }
  };

  const handleSelectClient = async (clientId: string) => {
    try {
      const res = await api.admin.getClientById(clientId);
      if (res.success) {
        setSelectedClient(res.data);
        setActiveTab('client-detail');
      }
    } catch (err: any) {
      showNotification(err.message || 'Mijoz ma\'lumotlarini yuklashda xatolik yuz berdi', 'danger');
    }
  };

  const handleSelectStaff = async (usr: any) => {
    if (usr.role === 'trainer' && usr.trainer?.id) {
      try {
        const res = await api.admin.getTrainerById(usr.trainer.id);
        if (res.success) {
          setSelectedStaff({ ...usr, trainerDetails: res.data });
          setActiveTab('staff-detail');
        }
      } catch (err: any) {
        showNotification(err.message || 'Xodim ma\'lumotlarini yuklashda xatolik yuz berdi', 'danger');
      }
    } else {
      setSelectedStaff(usr);
      setActiveTab('staff-detail');
    }
  };

  const handleExportPDF = (type: string) => {
    const doc = new jsPDF();
    doc.setFont('helvetica');
    
    if (type === 'income') {
      doc.setFontSize(16);
      doc.text('Kirim Tranzaksiyalari Hisoboti', 14, 20);
      doc.setFontSize(10);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 26);
      
      const headers = ['Mijoz', 'Summa (UZS)', 'To\'lov turi', 'Tranzaksiya ID', 'Izoh', 'Sana', 'Holati'];
      const rows = payments.map(p => [
        p.client?.user?.fullName || 'Noma\'lum',
        p.amount.toLocaleString(),
        p.paymentType,
        p.transactionId || '—',
        p.description || '—',
        new Date(p.paymentDate).toLocaleDateString(),
        p.status === 'successful' ? 'Muvaffaqiyatli' : p.status === 'pending' ? 'Kutilmoqda' : 'Xato'
      ]);
      
      autoTable(doc, {
        startY: 32,
        head: [headers],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [46, 204, 113] }
      });
      doc.save('kirimlar_hisoboti.pdf');
    } else if (type === 'expenses') {
      doc.setFontSize(16);
      doc.text('Chiqim Tranzaksiyalari Hisoboti', 14, 20);
      doc.setFontSize(10);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 26);
      
      const headers = ['Kategoriya', 'Summa (UZS)', 'Tavsif', 'Sana'];
      const rows = expenses.map(ex => [
        ex.category,
        ex.amount.toLocaleString(),
        ex.description || '—',
        new Date(ex.expenseDate).toLocaleDateString()
      ]);
      
      autoTable(doc, {
        startY: 32,
        head: [headers],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [231, 76, 60] }
      });
      doc.save('chiqimlar_hisoboti.pdf');
    } else if (type === 'category_summary') {
      doc.setFontSize(16);
      doc.text('Kategoriyalar bo‘yicha Xarajatlar Hisoboti', 14, 20);
      doc.setFontSize(10);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 26);
      
      const categoryTotals = expenses.reduce((acc: any, curr: any) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
      }, {});
      
      const headers = ['Kategoriya', 'Umumiy Summa (UZS)'];
      const rows = Object.keys(categoryTotals).map(cat => [
        cat,
        categoryTotals[cat].toLocaleString()
      ]);
      
      autoTable(doc, {
        startY: 32,
        head: [headers],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [155, 89, 182] }
      });
      doc.save('xarajatlar_tahlili_hisoboti.pdf');
    } else if (type === 'staff_salaries') {
      doc.setFontSize(16);
      doc.text('Xodimlar Oyliklari va Ish Vaqti Hisoboti', 14, 20);
      doc.setFontSize(10);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 26);
      
      const headers = ['Xodim (Murabbiy)', 'Soatbay Narxi (UZS)', 'Mashg‘ulotlar', 'Ishlagan Soati', 'Hisoblangan Oylik (UZS)'];
      const rows = trainerFinanceStats.map(t => [
        t.fullName,
        (t.pricePerHour || 0).toLocaleString(),
        t.completedWorkouts.toString(),
        t.totalHours.toString(),
        t.estimatedSalary.toLocaleString()
      ]);
      
      autoTable(doc, {
        startY: 32,
        head: [headers],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [52, 152, 219] }
      });
      doc.save('xodimlar_oyliklari_hisoboti.pdf');
    } else if (type === 'financial_summary') {
      doc.setFontSize(16);
      doc.text('Tizimning Umumiy Balans Hisoboti', 14, 20);
      doc.setFontSize(10);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 26);
      
      const totalIncome = payments.reduce((acc, curr) => acc + curr.amount, 0);
      const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
      const netProfit = totalIncome - totalExpenses;
      
      const headers = ['Ko‘rsatkich nomi', 'Qiymat'];
      const rows = [
        ['Jami Kirim (Abonementlar & To\'lovlar)', `${totalIncome.toLocaleString()} UZS`],
        ['Jami Chiqim (Xarajatlar & Oyliklar)', `${totalExpenses.toLocaleString()} UZS`],
        ['Sofi Foyda / Zarar', `${netProfit.toLocaleString()} UZS`],
        ['Kirim tranzaksiyalari soni', payments.length.toString()],
        ['Chiqim tranzaksiyalari soni', expenses.length.toString()],
      ];
      
      autoTable(doc, {
        startY: 32,
        head: [headers],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [241, 196, 15] },
        columnStyles: { 1: { fontStyle: 'bold' } }
      });
      doc.save('umumiy_balans_hisoboti.pdf');
    } else if (type === 'payment_types_summary') {
      doc.setFontSize(16);
      doc.text('To‘lov Turlari bo‘yicha Kirim Hisoboti', 14, 20);
      doc.setFontSize(10);
      doc.text(`Sana: ${new Date().toLocaleDateString()}`, 14, 26);
      
      const typeTotals = payments.reduce((acc: any, curr: any) => {
        acc[curr.paymentType] = (acc[curr.paymentType] || 0) + curr.amount;
        return acc;
      }, {});
      
      const headers = ['To‘lov Turi', 'Kirim Summasi (UZS)'];
      const rows = Object.keys(typeTotals).map(t => [
        t,
        typeTotals[t].toLocaleString()
      ]);
      
      autoTable(doc, {
        startY: 32,
        head: [headers],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [52, 73, 94] }
      });
      doc.save('tolov_turlari_hisoboti.pdf');
    }
  };

  useEffect(() => {
     loadStats();
     loadUsers();
     loadTrainers();
     loadMemberships();
     loadPayments();
     loadNotifications();
     loadLeads();
     loadFeedbacks();
     loadGroups();
     loadExpenses();
     loadSuppliers();
     loadContracts();
     loadCrmStats();
     loadLeaderboard();
     loadTrainerFinanceStats();
  }, []);

  // User CRUD handlers
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        // Update user
        const res = await api.admin.updateUser(editingUser.id, {
          fullName: uName,
          email: uEmail,
          phone: uPhone,
          role: uRole,
          dateOfBirth: uBirth,
          gender: uGender,
          isActive: editingUser.isActive
        });
        if (res.success) {
          if (uRole === 'trainer' && editingUser.trainer?.id) {
            await api.admin.updateTrainer(editingUser.trainer.id, {
              specialization: tSpecialization,
              experienceYears: Number(tExperienceYears) || 0,
              education: tEducation,
              certifications: tCertifications,
              pricePerHour: Number(tPricePerHour) || 0,
              isAvailable: tIsAvailable,
            });
          }
          showNotification(t('profileUpdateSuccess', language));
          loadUsers();
          loadTrainers();
          setUserModalOpen(false);
          if (selectedStaff && selectedStaff.id === editingUser.id) {
            if (uRole === 'trainer' && editingUser.trainer?.id) {
              const trRes = await api.admin.getTrainerById(editingUser.trainer.id);
              if (trRes.success) {
                setSelectedStaff({
                  ...editingUser,
                  fullName: uName,
                  email: uEmail,
                  phone: uPhone,
                  role: uRole,
                  dateOfBirth: uBirth,
                  gender: uGender,
                  trainerDetails: trRes.data
                });
              }
            } else {
              setSelectedStaff({
                ...editingUser,
                fullName: uName,
                email: uEmail,
                phone: uPhone,
                role: uRole,
                dateOfBirth: uBirth,
                gender: uGender
              });
            }
          }
        }
      } else {
        // Create user / trainer
        if (uRole === 'trainer') {
          const res = await api.admin.createTrainer({
            fullName: uName,
            email: uEmail,
            phone: uPhone,
            password: uPass,
            specialization: tSpecialization,
            experienceYears: Number(tExperienceYears) || 0,
            education: tEducation,
            certifications: tCertifications,
            pricePerHour: Number(tPricePerHour) || 0
          });
          if (res.success) {
            showNotification(t('profileUpdateSuccess', language));
            loadUsers();
            loadTrainers();
            setUserModalOpen(false);
          }
        } else {
          const res = await api.admin.createUser({
            fullName: uName,
            email: uEmail,
            phone: uPhone,
            password: uPass,
            role: uRole,
            dateOfBirth: uBirth,
            gender: uGender
          });
          if (res.success) {
            showNotification(t('profileUpdateSuccess', language));
            loadUsers();
            loadTrainers();
            setUserModalOpen(false);
          }
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik yuz berdi', 'danger');
    }
  };

  const openEditUser = (usr: any) => {
    setEditingUser(usr);
    setUName(usr.fullName);
    setUEmail(usr.email);
    setUPhone(usr.phone);
    setUPass('');
    setURole(usr.role);
    setUBirth(usr.dateOfBirth || '');
    setUGender(usr.gender || 'male');
    
    if (usr.role === 'trainer' && usr.trainer) {
      setTSpecialization(usr.trainer.specialization || '');
      setTExperienceYears(String(usr.trainer.experienceYears || 0));
      setTEducation(usr.trainer.education || '');
      setTCertifications(usr.trainer.certifications || '');
      setTPricePerHour(String(usr.trainer.pricePerHour || 0));
      setTIsAvailable(usr.trainer.isAvailable !== false);
    } else {
      setTSpecialization('');
      setTExperienceYears('0');
      setTEducation('');
      setTCertifications('');
      setTPricePerHour('0');
      setTIsAvailable(true);
    }
    setUserModalOpen(true);
  };

  const openCreateUser = () => {
    setEditingUser(null);
    setUName('');
    setUEmail('');
    setUPhone('');
    setUPass('');
    setURole('trainer');
    setUBirth('');
    setUGender('male');
    setTSpecialization('');
    setTExperienceYears('0');
    setTEducation('');
    setTCertifications('');
    setTPricePerHour('0');
    setTIsAvailable(true);
    setUserModalOpen(true);
  };

  const handleDeleteUser = async (id: string) => {
    if (window.confirm('Haqiqatdan ham ushbu foydalanuvchini o\'chirmoqchimisiz? Ushbu amal GDPR qoidalariga ko\'ra uning barcha bog\'liq faoliyat jadvallarini ham butunlay to\'xtatadi.')) {
      try {
        const res = await api.admin.deleteUser(id);
        if (res.success) {
          showNotification('Foydalanuvchi o\'chirildi (GDPR bo\'yicha tozalash)');
          loadUsers();
          loadStats();
          setActiveTab('staff');
        }
      } catch (err: any) {
        showNotification(err.message || 'O\'chirishda xatolik', 'danger');
      }
    }
  };

  const handleToggleActive = async (usr: any) => {
    try {
      const res = await api.admin.updateUser(usr.id, {
        ...usr,
        isActive: !usr.isActive
      });
      if (res.success) {
        showNotification(`Foydalanuvchi holati yangilandi!`);
        loadUsers();
      }
    } catch (err) {}
  };

  // Membership CRUD handlers
  const handleSaveMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const featuresArr = mFeatures.split(',').map(f => f.trim()).filter(Boolean);
      if (editingMembership) {
        const res = await api.admin.updateMembership(editingMembership.id, {
          name: mName,
          description: mDesc,
          durationDays: Number(mDuration),
          price: Number(mPrice),
          features: featuresArr
        });
        if (res.success) {
          showNotification('Abonement yangilandi!');
          loadMemberships();
          setMModalOpen(false);
        }
      } else {
        const res = await api.admin.createMembership({
          name: mName,
          description: mDesc,
          durationDays: Number(mDuration),
          price: Number(mPrice),
          features: featuresArr
        });
        if (res.success) {
          showNotification('Abonement yaratildi!');
          loadMemberships();
          setMModalOpen(false);
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik', 'danger');
    }
  };

  const openCreateMembership = () => {
    setEditingMembership(null);
    setMName('');
    setMDesc('');
    setMDuration('30');
    setMPrice('350000');
    setMFeatures('Kirish zali, Kardio zona');
    setMModalOpen(true);
  };

  const openEditMembership = (m: any) => {
    setEditingMembership(m);
    setMName(m.name);
    setMDesc(m.description || '');
    setMDuration(String(m.durationDays));
    setMPrice(String(m.price));
    setMFeatures(m.features.join(', '));
    setMModalOpen(true);
  };
  // Supplier Actions
  const openCreateSupplier = () => {
    setEditingSupplier(null);
    setSupName('');
    setSupPerson('');
    setSupEmail('');
    setSupPhone('');
    setSupAddress('');
    setSupplierModalOpen(true);
  };

  const openEditSupplier = (supplier: any) => {
    setEditingSupplier(supplier);
    setSupName(supplier.name);
    setSupPerson(supplier.contactPerson || '');
    setSupEmail(supplier.email || '');
    setSupPhone(supplier.phone || '');
    setSupAddress(supplier.address || '');
    setSupplierModalOpen(true);
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSupplier) {
        const res = await api.admin.updateSupplier(editingSupplier.id, {
          name: supName,
          contactPerson: supPerson,
          email: supEmail,
          phone: supPhone,
          address: supAddress,
          isActive: editingSupplier.isActive,
        });
        if (res.success) {
          showNotification('Ta\'minotchi yangilandi!');
          loadSuppliers();
          setSupplierModalOpen(false);
        }
      } else {
        const res = await api.admin.createSupplier({
          name: supName,
          contactPerson: supPerson,
          email: supEmail,
          phone: supPhone,
          address: supAddress,
        });
        if (res.success) {
          showNotification('Ta\'minotchi qo\'shildi!');
          loadSuppliers();
          setSupplierModalOpen(false);
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Ta\'minotchini saqlashda xatolik', 'danger');
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    if (window.confirm('Haqiqatdan ham ushbu ta\'minotchini o\'chirmoqchimisiz? Buning natijasida unga tegishli barcha shartnomalar ham o\'chib ketadi.')) {
      try {
        const res = await api.admin.deleteSupplier(id);
        if (res.success) {
          showNotification('Ta\'minotchi o\'chirildi');
          loadSuppliers();
          loadContracts();
        }
      } catch (err: any) {
        showNotification(err.message || 'Xatolik yuz berdi', 'danger');
      }
    }
  };

  const handleToggleSupplierActive = async (supplier: any) => {
    try {
      const res = await api.admin.updateSupplier(supplier.id, {
        ...supplier,
        isActive: !supplier.isActive,
      });
      if (res.success) {
        showNotification('Ta\'minotchi holati yangilandi!');
        loadSuppliers();
      }
    } catch (err) {}
  };

  // Contract Actions
  const openCreateContract = () => {
    setEditingContract(null);
    setConSupplierId(suppliers[0]?.id || '');
    setConTitle('');
    setConNumber('');
    setConAmount('0');
    setConStart('');
    setConEnd('');
    setConStatus('active');
    setConDetails('');
    setContractModalOpen(true);
  };

  const openEditContract = (contract: any) => {
    setEditingContract(contract);
    setConSupplierId(contract.supplierId);
    setConTitle(contract.title);
    setConNumber(contract.contractNumber);
    setConAmount(String(contract.amount));
    setConStart(new Date(contract.startDate).toISOString().substring(0, 10));
    setConEnd(new Date(contract.endDate).toISOString().substring(0, 10));
    setConStatus(contract.status);
    setConDetails(contract.details || '');
    setContractModalOpen(true);
  };

  const handleSaveContract = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingContract) {
        const res = await api.admin.updateContract(editingContract.id, {
          title: conTitle,
          contractNumber: conNumber,
          amount: Number(conAmount) || 0,
          startDate: conStart,
          endDate: conEnd,
          status: conStatus,
          details: conDetails,
        });
        if (res.success) {
          showNotification('Shartnoma yangilandi!');
          loadContracts();
          setContractModalOpen(false);
        }
      } else {
        const res = await api.admin.createContract({
          supplierId: conSupplierId,
          title: conTitle,
          contractNumber: conNumber,
          amount: Number(conAmount) || 0,
          startDate: conStart,
          endDate: conEnd,
          status: conStatus,
          details: conDetails,
        });
        if (res.success) {
          showNotification('Shartnoma qo\'shildi!');
          loadContracts();
          setContractModalOpen(false);
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Shartnomani saqlashda xatolik', 'danger');
    }
  };

  const handleDeleteContract = async (id: string) => {
    if (window.confirm('Haqiqatdan ham ushbu shartnomani o\'chirmoqchimisiz?')) {
      try {
        const res = await api.admin.deleteContract(id);
        if (res.success) {
          showNotification('Shartnoma o\'chirildi');
          loadContracts();
        }
      } catch (err: any) {
        showNotification(err.message || 'Xatolik yuz berdi', 'danger');
      }
    }
  };

  const handleDownloadContractPdf = async (contractId: string, contractNumber: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/admin/contracts/${contractId}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('gym_token')}`
        }
      });
      if (!response.ok) {
        throw new Error('Shartnomani yuklab olishda xatolik yuz berdi');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shartnoma_${contractNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showNotification('Shartnoma PDF shaklida yuklandi');
    } catch (err: any) {
      showNotification(err.message || 'Yuklab olishda xatolik', 'danger');
    }
  };

  // Client Contracts Action Handlers
  const handleSaveClientContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;
    try {
      const res = await api.crm.createClientContract({
        clientId: selectedClient.id,
        title: ccTitle,
        contractNumber: ccNumber,
        amount: Number(ccAmount) || 0,
        startDate: ccStart,
        endDate: ccEnd,
        status: ccStatus,
        details: ccDetails,
      });
      if (res.success) {
        showNotification('Mijoz shartnomasi muvaffaqiyatli qoshildi!');
        // Reload selected client
        const detailRes = await api.admin.getClientById(selectedClient.id);
        if (detailRes.success) {
          setSelectedClient(detailRes.data);
        }
        setClientContractModalOpen(false);
      }
    } catch (err: any) {
      showNotification(err.message || 'Shartnomani saqlashda xatolik yuz berdi', 'danger');
    }
  };

  const handleDeleteClientContract = async (id: string) => {
    if (!selectedClient) return;
    if (window.confirm('Haqiqatdan ham ushbu mijoz shartnomasini o\'chirmoqchimisiz?')) {
      try {
        const res = await api.crm.deleteClientContract(id);
        if (res.success) {
          showNotification('Mijoz shartnomasi ochirildi');
          // Reload selected client
          const detailRes = await api.admin.getClientById(selectedClient.id);
          if (detailRes.success) {
            setSelectedClient(detailRes.data);
          }
        }
      } catch (err: any) {
        showNotification(err.message || 'O\'chirishda xatolik yuz berdi', 'danger');
      }
    }
  };

  const handleGenerateAiMessage = async () => {
    if (!selectedClient) return;
    setAiGenerating(true);
    try {
      const res = await api.crm.generateAiMessage({
        clientId: selectedClient.id,
        templateType: aiTemplate,
        customNotes: aiCustomNotes,
      });
      if (res.success) {
        setAiText(res.text);
        showNotification('AI matni muvaffaqiyatli shakllantirildi!');
      }
    } catch (err: any) {
      showNotification(err.message || 'AI xabarini yaratishda xatolik yuz berdi', 'danger');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSendSocialMessage = async () => {
    if (!selectedClient || !aiText) return;
    try {
      const res = await api.crm.sendSocialMessage({
        clientId: selectedClient.id,
        channel: aiChannel,
        templateType: aiTemplate,
        messageText: aiText,
      });
      if (res.success) {
        showNotification(`Xabar ${aiChannel} orqali yuborildi (Simulyatsiya)!`);
        // Reload selected client
        const detailRes = await api.admin.getClientById(selectedClient.id);
        if (detailRes.success) {
          setSelectedClient(detailRes.data);
        }
        setAiText('');
        setAiCustomNotes('');
      }
    } catch (err: any) {
      showNotification(err.message || 'Xabarni yuborishda xatolik yuz berdi', 'danger');
    }
  };

  // Client CRUD Action Handlers
  const openCreateClient = () => {
    setEditingClient(null);
    setClFullName('');
    setClEmail('');
    setClPhone('');
    setClPassword('');
    setClBirth('');
    setClGender('male');
    setClGoal('');
    setClHeight('');
    setClWeight('');
    setClEmergency('');
    setClMedical('');
    setClientModalOpen(true);
  };

  const openEditClient = (usr: any) => {
    setEditingClient(usr);
    setClFullName(usr.fullName);
    setClEmail(usr.email);
    setClPhone(usr.phone);
    setClPassword('');
    setClBirth(usr.dateOfBirth || '');
    setClGender(usr.gender || 'male');
    setClGoal(usr.client?.goal || '');
    setClHeight(String(usr.client?.height || ''));
    setClWeight(String(usr.client?.weight || ''));
    setClEmergency(usr.client?.emergencyContact || '');
    setClMedical(usr.client?.medicalConditions || '');
    setClientModalOpen(true);
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingClient) {
        // Edit flow
        // 1. Update user info
        const userRes = await api.admin.updateUser(editingClient.id, {
          fullName: clFullName,
          email: clEmail,
          phone: clPhone,
          role: 'client',
          isActive: editingClient.isActive,
          dateOfBirth: clBirth,
          gender: clGender,
        });

        // 2. Update client details
        if (userRes.success && editingClient.client?.id) {
          await api.admin.updateClient(editingClient.client.id, {
            height: clHeight ? Number(clHeight) : null,
            weight: clWeight ? Number(clWeight) : null,
            goal: clGoal,
            medicalConditions: clMedical,
            emergencyContact: clEmergency,
          });
        }
        showNotification('Mijoz ma\'lumotlari muvaffaqiyatli yangilandi!');
      } else {
        // Create flow
        // 1. Create user with client role
        const createRes = await api.admin.createUser({
          fullName: clFullName,
          email: clEmail,
          phone: clPhone,
          password: clPassword,
          role: 'client',
          dateOfBirth: clBirth,
          gender: clGender,
        });

        if (createRes.success) {
          // Reload users to find the new user's client profile ID
          const usersRes = await api.admin.getUsers();
          if (usersRes.success) {
            setUsers(usersRes.data);
            const newUser = usersRes.data.find((u: any) => u.email === clEmail);
            if (newUser && newUser.client?.id) {
              await api.admin.updateClient(newUser.client.id, {
                height: clHeight ? Number(clHeight) : null,
                weight: clWeight ? Number(clWeight) : null,
                goal: clGoal,
                medicalConditions: clMedical,
                emergencyContact: clEmergency,
              });
            }
          }
        }
        showNotification('Yangi mijoz muvaffaqiyatli qo\'shildi!');
      }
      loadUsers();
      loadStats();
      setClientModalOpen(false);
    } catch (err: any) {
      showNotification(err.message || 'Mijozni saqlashda xatolik', 'danger');
    }
  };

  return (
    <div className="app-container">
      {/* Mobile Top Bar */}
      <div className="mobile-header">
        <div className="mobile-logo-container">
          <span style={{ fontSize: '20px' }}>💪</span>
          <span className="logo-text" style={{ fontSize: '18px', fontWeight: 'bold' }}>GYM MASTER</span>
        </div>
        
        <div className="mobile-header-actions">
          {/* Notification Bell Dropdown */}
          <div className="notification-container">
            <button type="button" className="notification-bell-btn" onClick={() => setNotifOpen(!notifOpen)}>
              🔔
              {unreadCount > 0 && <span className="notification-ping"></span>}
            </button>
            
            {notifOpen && (
              <div className="notification-dropdown">
                <div className="notification-dropdown-header">
                  <h4>{t('notifications', language)}</h4>
                  <span className="badge badge-info">{unreadCount} {t('unread', language)}</span>
                </div>
                <div className="notification-list-scroll">
                  {notifications.length === 0 ? (
                    <div className="notification-empty">{t('noNotifications', language)}</div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id} 
                        className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                        onClick={() => {
                          handleMarkRead(n.id);
                          setNotifOpen(false);
                        }}
                      >
                        <div className="notification-item-title">{n.title}</div>
                        <div className="notification-item-desc">{n.message}</div>
                        <div className="notification-item-time">
                          {new Date(n.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="user-badge-container">
            <div className="user-badge" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div className="user-avatar">👑</div>
              <span>{user.fullName.split(' ')[0]}</span>
              <span style={{ fontSize: '10px', marginLeft: '4px', opacity: 0.7 }}>▼</span>
            </div>
            
            {userMenuOpen && (
              <div className="user-dropdown">
                <div className="user-dropdown-info">
                  <span style={{ fontWeight: 'bold', color: '#FFFFFF' }}>{user.fullName}</span>
                  <span style={{ fontSize: '11px', color: 'var(--accent-neon)', textTransform: 'uppercase', marginTop: '2px' }}>
                    {user.role}
                  </span>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item logout-item" onClick={onLogout}>
                  ↩️ {t('logout', language)}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="mobile-bottom-nav">
        <div className={`bottom-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')} title={t('dashboard', language)}>
          📊
        </div>
        <div className={`bottom-nav-item ${activeTab === 'staff' ? 'active' : ''}`} onClick={() => {
          setActiveTab('staff');
          setSelectedStaff(null);
        }} title={t('staff', language)}>
          🧑‍💼
        </div>
        <div className={`bottom-nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')} title={t('clients', language)}>
          👥
        </div>
        <div className={`bottom-nav-item ${activeTab === 'memberships' ? 'active' : ''}`} onClick={() => setActiveTab('memberships')} title={t('memberships', language)}>
          💳
        </div>
        <div className={`bottom-nav-item ${activeTab === 'finance' ? 'active' : ''}`} onClick={() => {
          setActiveTab('finance');
          setFinanceSubTab('income');
        }} title={t('finance', language)}>
          💰
        </div>
        <div className={`bottom-nav-item ${activeTab === 'crm' ? 'active' : ''}`} onClick={() => setActiveTab('crm')} title={t('crm', language)}>
          💼
        </div>
        <div className={`bottom-nav-item ${activeTab === 'groups' ? 'active' : ''}`} onClick={() => setActiveTab('groups')} title={t('groups', language)}>
          👥
        </div>
        <div className={`bottom-nav-item ${activeTab === 'suppliers' ? 'active' : ''}`} onClick={() => {
          setActiveTab('suppliers');
          setSuppliersSubTab('list');
        }} title={t('suppliers', language)}>
          🤝
        </div>
        <div className={`bottom-nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')} title={t('settings', language)}>
          ⚙️
        </div>
      </div>

      {/* Sidebar Navigation */}
      <div className="sidebar">
        <div className="logo-container">
          <div style={{ fontSize: '28px' }}>💪</div>
          <div className="logo-text">GYM MASTER</div>
        </div>
        
        <ul className="nav-links">
          <li className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            📊 {t('dashboard', language)}
          </li>
          <li className={`nav-item ${activeTab === 'staff' ? 'active' : ''}`} onClick={() => {
            setActiveTab('staff');
            setSelectedStaff(null);
          }}>
            🧑‍💼 {t('staff', language)}
          </li>
          <li className={`nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')}>
            👥 {t('clients', language)}
          </li>
          <li className={`nav-item ${activeTab === 'memberships' ? 'active' : ''}`} onClick={() => setActiveTab('memberships')}>
            💳 {t('memberships', language)}
          </li>
          <li className={`nav-item ${activeTab === 'finance' ? 'active' : ''}`} onClick={() => {
            setActiveTab('finance');
            setFinanceSubTab('income');
          }}>
            💰 {t('finance', language)}
          </li>
          <li className={`nav-item ${activeTab === 'crm' ? 'active' : ''}`} onClick={() => setActiveTab('crm')}>
            💼 {t('crm', language)}
          </li>
          <li className={`nav-item ${activeTab === 'groups' ? 'active' : ''}`} onClick={() => setActiveTab('groups')}>
            👥 {t('groups', language)}
          </li>
          <li className={`nav-item ${activeTab === 'suppliers' ? 'active' : ''}`} onClick={() => {
            setActiveTab('suppliers');
            setSuppliersSubTab('list');
          }}>
            🤝 {t('suppliers', language)}
          </li>
          <li className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            ⚙️ {t('settings', language)}
          </li>
        </ul>
      </div>

      {/* Main Content Pane */}
      <div className="main-content">
        {/* Header bar */}
        <div className="dashboard-header">
          <div>
            <span style={{ textTransform: 'uppercase', color: 'var(--accent-neon)', fontSize: '12px', fontWeight: 'bold' }}>{t('adminPanel', language)}</span>
            <h2 style={{ fontSize: '28px', marginTop: '4px' }}>{t('hello', language)}, {user.fullName}!</h2>
          </div>
          <div className="desktop-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Notification Bell Dropdown */}
            <div className="notification-container">
              <button type="button" className="notification-bell-btn" onClick={() => setNotifOpen(!notifOpen)}>
                🔔
                {unreadCount > 0 && <span className="notification-ping"></span>}
              </button>
              
              {notifOpen && (
                <div className="notification-dropdown">
                  <div className="notification-dropdown-header">
                    <h4>{t('notifications', language)}</h4>
                    <span className="badge badge-info">{unreadCount} {t('unread', language)}</span>
                  </div>
                  <div className="notification-list-scroll">
                    {notifications.length === 0 ? (
                      <div className="notification-empty">{t('noNotifications', language)}</div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                          onClick={() => {
                            handleMarkRead(n.id);
                            setNotifOpen(false);
                          }}
                        >
                          <div className="notification-item-title">{n.title}</div>
                          <div className="notification-item-desc">{n.message}</div>
                          <div className="notification-item-time">
                            {new Date(n.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="user-badge-container">
              <div className="user-badge" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <div className="user-avatar">👑</div>
                <span>{user.fullName}</span>
                <span style={{ fontSize: '10px', marginLeft: '4px', opacity: 0.7 }}>▼</span>
              </div>
              
              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-info">
                    <span style={{ fontWeight: 'bold', color: '#FFFFFF' }}>{user.fullName}</span>
                    <span style={{ fontSize: '11px', color: 'var(--accent-neon)', textTransform: 'uppercase', marginTop: '2px' }}>
                      {user.role}
                    </span>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout-item" onClick={onLogout}>
                    ↩️ {t('logout', language)}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Global Alert Notification */}
        {alertMsg && (
          <div className={`glass-card animate-fade-in`} style={{
            background: alertType === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            borderColor: alertType === 'success' ? 'var(--color-success)' : 'var(--color-danger)',
            color: alertType === 'success' ? 'var(--color-success)' : 'var(--color-danger)',
            padding: '12px 20px',
            marginBottom: '24px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span>{alertType === 'success' ? '✓' : '⚠️'}</span>
            <span>{alertMsg}</span>
          </div>
        )}

        {/* 1. Main Dashboard View */}
        {activeTab === 'dashboard' && (
          <div className="animate-fade-in">
            {/* Quick Stats Grid */}
            <div className="stats-grid">
              <div className="glass-card stat-card">
                <div className="stat-info">
                  <span className="stat-label">{t('totalClients', language)}</span>
                  <span className="stat-val">{stats.totalClients}</span>
                </div>
                <div className="stat-icon">👥</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-info">
                  <span className="stat-label">{t('totalTrainers', language)}</span>
                  <span className="stat-val">{stats.totalTrainers}</span>
                </div>
                <div className="stat-icon">🏋️‍♂️</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-info">
                  <span className="stat-label">{t('activeMemberships', language)}</span>
                  <span className="stat-val">{stats.activeMemberships}</span>
                </div>
                <div className="stat-icon">💳</div>
              </div>
              <div className="glass-card stat-card" style={{ background: 'linear-gradient(135deg, rgba(0,242,254,0.1) 0%, rgba(17,24,39,0.7) 100%)' }}>
                <div className="stat-info">
                  <span className="stat-label">{t('totalRevenue', language)}</span>
                  <span className="stat-val" style={{ color: 'var(--accent-neon)' }}>
                    {stats.totalRevenue ? stats.totalRevenue.toLocaleString() : 0} UZS
                  </span>
                </div>
                <div className="stat-icon">💰</div>
              </div>
            </div>

            {/* Dashboard Visual Mock Charts and Recent Activities */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
              {/* Revenue Trends */}
              <div className="glass-card">
                <h3 style={{ marginBottom: '20px' }}>{t('revenueTrends', language)}</h3>
                <div style={{ height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '10px 20px', borderLeft: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '30%' }}>
                    <div style={{ height: '60px', width: '30px', background: 'var(--secondary-glow)', borderRadius: '6px 6px 0 0' }}></div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t('daily', language)}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{(stats.dailyRevenue || 0).toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '30%' }}>
                    <div style={{ height: '120px', width: '30px', background: 'var(--primary-glow)', borderRadius: '6px 6px 0 0' }}></div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t('weekly', language)}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{(stats.weeklyRevenue || 0).toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '30%' }}>
                    <div style={{ height: '180px', width: '30px', background: 'var(--primary-glow)', borderRadius: '6px 6px 0 0', boxShadow: 'var(--shadow-glow)' }}></div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t('monthly', language)}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{(stats.monthlyRevenue || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Status breakdown */}
              <div className="glass-card">
                <h3 style={{ marginBottom: '16px' }}>{t('gymStatus', language)}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                      <span>{t('clientCapacity', language)}</span>
                      <span>85%</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: '85%', background: 'var(--primary-glow)' }}></div>
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                      <span>{t('trainerActivity', language)}</span>
                      <span>92%</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: '92%', background: 'var(--secondary-glow)' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Staff Management (Xodimlar) Tab */}
        {activeTab === 'staff' && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>🧑‍💼 {t('staff', language)}</h3>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexGrow: 1, justifyContent: 'flex-end' }}>
                <input 
                  type="text" 
                  className="glow-input" 
                  style={{ maxWidth: '300px' }} 
                  placeholder={language === 'uz' ? 'Qidiruv...' : 'Search...'} 
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                />
                <button className="btn-primary" onClick={openCreateUser}>
                  ➕ {t('createStaff', language)}
                </button>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('fullName', language)}</th>
                    <th>Email / {t('phone', language)}</th>
                    <th>{t('role', language)}</th>
                    <th>{t('specialization', language)}</th>
                    <th>{t('experience', language)}</th>
                    <th>{t('status', language)}</th>
                    <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter(usr => (usr.role === 'admin' || usr.role === 'trainer') &&
                      (usr.fullName.toLowerCase().includes(staffSearch.toLowerCase()) || 
                       usr.email.toLowerCase().includes(staffSearch.toLowerCase()) || 
                       usr.phone.includes(staffSearch))
                    )
                    .map(usr => (
                      <tr key={usr.id}>
                        <td>
                          <span style={{ fontWeight: '600' }}>{usr.fullName}</span>
                        </td>
                        <td>
                          <div>{usr.email}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{usr.phone}</div>
                        </td>
                        <td>
                          <span className={`badge ${
                            usr.role === 'admin' ? 'badge-danger' : 'badge-warning'
                          }`}>
                            {usr.role === 'admin' ? t('roleAdmin', language) : t('roleTrainer', language)}
                          </span>
                        </td>
                        <td>
                          {usr.role === 'trainer' ? (usr.trainer?.specialization || '—') : '—'}
                        </td>
                        <td>
                          {usr.role === 'trainer' ? `${usr.trainer?.experienceYears || 0} yil` : '—'}
                        </td>
                        <td>
                          <span
                            onClick={() => handleToggleActive(usr)}
                            style={{ cursor: 'pointer' }}
                            className={`badge ${usr.isActive ? 'badge-success' : 'badge-danger'}`}
                          >
                            {usr.isActive ? t('active', language) : t('inactive', language)}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleSelectStaff(usr)}>
                              🔍 {t('details', language)}
                            </button>
                            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEditUser(usr)}>
                              ✏️ {t('edit', language)}
                            </button>
                            <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteUser(usr.id)}>
                              🗑️ {t('delete', language)}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {users.filter(usr => usr.role === 'admin' || usr.role === 'trainer').length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Hech qanday xodim topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Staff Profile Detail View */}
        {activeTab === 'staff-detail' && selectedStaff && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top Back Action */}
            <button className="btn-secondary" style={{ width: 'fit-content' }} onClick={() => setActiveTab('staff')}>
              ← {t('staff', language)}
            </button>

            {/* Profile Overview Card */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: selectedStaff.role === 'admin' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)', fontSize: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  {selectedStaff.role === 'admin' ? '👑' : '🏋️'}
                </div>
                <h3 style={{ fontSize: '20px' }}>{selectedStaff.fullName}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px' }}>{selectedStaff.email}</p>
                <div style={{ marginBottom: '20px' }}>
                  <span className={`badge ${selectedStaff.role === 'admin' ? 'badge-danger' : 'badge-warning'}`}>
                    {selectedStaff.role === 'admin' ? t('roleAdmin', language) : t('roleTrainer', language)}
                  </span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', borderTop: '1px solid var(--border-glass)', paddingTop: '20px', fontSize: '13px', textAlign: 'left' }}>
                  <div><strong>{t('phone', language)}:</strong> {selectedStaff.phone}</div>
                  <div><strong>{t('dob', language)}:</strong> {selectedStaff.dateOfBirth || '—'}</div>
                  <div><strong>{t('gender', language)}:</strong> {selectedStaff.gender === 'male' ? t('male', language) : t('female', language)}</div>
                  <div><strong>{t('status', language)}:</strong> {selectedStaff.isActive ? t('active', language) : t('inactive', language)}</div>
                </div>
              </div>

              {/* Professional Profile details (Only for Trainers) */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h3>{t('staffProfile', language)}</h3>
                {selectedStaff.role === 'trainer' && selectedStaff.trainerDetails ? (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('specialization', language)}</div>
                        <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{selectedStaff.trainerDetails.specialization || '—'}</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('experience', language)}</div>
                        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{selectedStaff.trainerDetails.experienceYears || 0} yil</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('pricePerHour', language)}</div>
                        <div style={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--accent-neon)' }}>
                          {selectedStaff.trainerDetails.pricePerHour ? selectedStaff.trainerDetails.pricePerHour.toLocaleString() : 0} UZS
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: '10px' }}>
                      <strong>Kvalifikatsiya / Ta'lim:</strong>
                      <p style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '14px', background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                        {selectedStaff.trainerDetails.education || '—'}
                      </p>
                    </div>

                    <div>
                      <strong>Sertifikatlar:</strong>
                      <p style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '14px' }}>
                        {selectedStaff.trainerDetails.certifications || '—'}
                      </p>
                    </div>
                  </>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                    Admin xodimlari uchun qo'shimcha professional profil mavjud emas.
                  </div>
                )}
              </div>
            </div>

            {/* Groups Led (Only for Trainers) */}
            {selectedStaff.role === 'trainer' && selectedStaff.trainerDetails && (
              <div className="glass-card">
                <h3>👥 Biriktirilgan Guruhlar</h3>
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Guruh Nomi</th>
                        <th>Jadval vaqti</th>
                        <th>Mijozlar soni</th>
                        <th>A'zolar ro'yxati</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!selectedStaff.trainerDetails.groups || selectedStaff.trainerDetails.groups.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            Ushbu murabbiyga hali guruhlar biriktirilmagan
                          </td>
                        </tr>
                      ) : (
                        selectedStaff.trainerDetails.groups.map((grp: any) => (
                          <tr key={grp.id}>
                            <td style={{ fontWeight: '600' }}>{grp.name}</td>
                            <td>{grp.schedule}</td>
                            <td>
                              <span className="badge badge-info">{grp.clients?.length || 0}</span>
                            </td>
                            <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {grp.clients?.map((c: any) => c.user?.fullName).join(', ') || '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Workouts History (Only for Trainers) */}
            {selectedStaff.role === 'trainer' && selectedStaff.trainerDetails && (
              <div className="glass-card">
                <h3>📅 O'tkazilgan Mashg'ulotlar Tarixi</h3>
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Sana va vaqt</th>
                        <th>Mashg'ulot turi</th>
                        <th>Mijoz</th>
                        <th>Davomiyligi</th>
                        <th>Izoh / Eslatmalar</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!selectedStaff.trainerDetails.workouts || selectedStaff.trainerDetails.workouts.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            Murabbiy boshchiligida hali mashg'ulotlar o'tkazilmagan
                          </td>
                        </tr>
                      ) : (
                        selectedStaff.trainerDetails.workouts.map((w: any) => (
                          <tr key={w.id}>
                            <td>{new Date(w.scheduledDate).toLocaleString()}</td>
                            <td style={{ fontWeight: '600' }}>{w.workoutType}</td>
                            <td>{w.client?.user?.fullName || '—'}</td>
                            <td>{w.durationMinutes} daqiqa</td>
                            <td>{w.notes || '—'}</td>
                            <td>
                              <span className={`badge ${w.status === 'completed' ? 'badge-success' : w.status === 'scheduled' ? 'badge-info' : 'badge-danger'}`}>
                                {w.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3.5. Clients List Tab */}
        {activeTab === 'clients' && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>👥 {t('clients', language)}</h3>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input 
                  type="text" 
                  className="glow-input" 
                  style={{ maxWidth: '300px' }} 
                  placeholder="Mijoz ismi yoki tel raqami..." 
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
                <button className="btn-primary" onClick={openCreateClient}>
                  ➕ Yangi Mijoz
                </button>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('fullName', language)}</th>
                    <th>{t('phone', language)}</th>
                    <th>{t('gender', language)}</th>
                    <th>{t('dob', language)}</th>
                    <th>{t('fitnessGoal', language)}</th>
                    <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter(u => u.role === 'client' && u.client && 
                      (u.fullName.toLowerCase().includes(clientSearch.toLowerCase()) || 
                       u.phone.includes(clientSearch))
                    )
                    .map(u => (
                      <tr key={u.id}>
                        <td>
                          <div style={{ fontWeight: '600' }}>{u.fullName}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{u.email}</div>
                        </td>
                        <td>{u.phone}</td>
                        <td>{u.gender === 'male' ? t('male', language) : t('female', language)}</td>
                        <td>{u.dateOfBirth || '—'}</td>
                        <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {u.client?.goal || '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button 
                              className="btn-primary" 
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => handleSelectClient(u.client.id)}
                            >
                              🔍 {t('details', language)}
                            </button>
                            <button 
                              className="btn-secondary" 
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => openEditClient(u)}
                            >
                              ✏️ {t('edit', language)}
                            </button>
                            <button 
                              className="btn-danger" 
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => handleDeleteUser(u.id)}
                            >
                              🗑️ {t('delete', language)}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                  {users.filter(u => u.role === 'client' && u.client).length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        Hech qanday mijoz topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'clients' && clientModalOpen && (
          <>
            <div className="drawer-backdrop" onClick={() => setClientModalOpen(false)}></div>
            <div className="side-drawer-right">
              <div className="modal-header">
                <h3>👥 {editingClient ? 'Mijozni tahrirlash' : 'Yangi mijoz qo\'shish'}</h3>
                <button type="button" className="close-btn" style={{ background: 'none', border: 'none', color: '#FFFFFF', fontSize: '20px', cursor: 'pointer', opacity: 0.7 }} onClick={() => setClientModalOpen(false)}>×</button>
              </div>
              <form onSubmit={handleSaveClient} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="glow-label">{t('fullName', language)}</label>
                    <input type="text" required className="glow-input" value={clFullName} onChange={(e) => setClFullName(e.target.value)} placeholder="Ali Valiyev" />
                  </div>
                  <div>
                    <label className="glow-label">{t('phone', language)}</label>
                    <input type="text" required className="glow-input" value={clPhone} onChange={(e) => setClPhone(e.target.value)} placeholder="+998901234567" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="glow-label">{t('email', language)}</label>
                    <input type="email" required className="glow-input" value={clEmail} onChange={(e) => setClEmail(e.target.value)} placeholder="client@gym.uz" />
                  </div>
                  {!editingClient && (
                    <div>
                      <label className="glow-label">{t('password', language)}</label>
                      <input type="password" required className="glow-input" value={clPassword} onChange={(e) => setClPassword(e.target.value)} placeholder="******" />
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="glow-label">{t('dob', language)}</label>
                    <input type="date" className="glow-input" value={clBirth} onChange={(e) => setClBirth(e.target.value)} />
                  </div>
                  <div>
                    <label className="glow-label">{t('gender', language)}</label>
                    <select className="glow-input" value={clGender} onChange={(e) => setClGender(e.target.value)}>
                      <option value="male">{t('male', language)}</option>
                      <option value="female">{t('female', language)}</option>
                    </select>
                  </div>
                </div>

                <h4 style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '6px', color: 'var(--accent-neon)', marginTop: '10px' }}>🏃 Fitnes Parametrlari</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="glow-label">{t('height', language)} (sm)</label>
                    <input type="number" className="glow-input" value={clHeight} onChange={(e) => setClHeight(e.target.value)} placeholder="180" />
                  </div>
                  <div>
                    <label className="glow-label">{t('weight', language)} (kg)</label>
                    <input type="number" className="glow-input" value={clWeight} onChange={(e) => setClWeight(e.target.value)} placeholder="75" />
                  </div>
                </div>

                <div>
                  <label className="glow-label">{t('fitnessGoal', language)}</label>
                  <input type="text" className="glow-input" value={clGoal} onChange={(e) => setClGoal(e.target.value)} placeholder="Vazn yo'qotish, mushak massasini oshirish..." />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="glow-label">{t('emergencyContact', language)}</label>
                    <input type="text" className="glow-input" value={clEmergency} onChange={(e) => setClEmergency(e.target.value)} placeholder="Otasi: +998907654321" />
                  </div>
                  <div>
                    <label className="glow-label">{t('medicalConditions', language)}</label>
                    <input type="text" className="glow-input" value={clMedical} onChange={(e) => setClMedical(e.target.value)} placeholder="Allergiya, jarohatlar..." />
                  </div>
                </div>

                <div className="modal-actions" style={{ marginTop: '25px', display: 'flex', gap: '12px' }}>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setClientModalOpen(false)}>
                    {t('cancelBtn', language)}
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                    {t('save', language)}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}


        {/* 3.6. Client Profile Detail Tab (Admins inspect all logs) */}
        {activeTab === 'client-detail' && selectedClient && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top Back Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button className="btn-secondary" style={{ width: 'fit-content' }} onClick={() => {
                setActiveTab('clients');
                setClientDetailSubTab('info');
              }}>
                ← {t('clients', language)}
              </button>
              <h3 style={{ fontSize: '22px', margin: 0 }}>{selectedClient.user?.fullName}</h3>
            </div>

            {/* Sub-tab Bar inside Client Details */}
            <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>
              <button 
                onClick={() => setClientDetailSubTab('info')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: clientDetailSubTab === 'info' ? 'var(--accent-neon)' : 'var(--text-muted)',
                  borderBottom: clientDetailSubTab === 'info' ? '2px solid var(--accent-neon)' : 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                💪 {t('healthMetrics', language)} & {t('workoutHistory', language)}
              </button>
              <button 
                onClick={() => {
                  setClientDetailSubTab('contracts');
                  // Reset form fields
                  setCcTitle('');
                  setCcNumber(`MC-${Math.floor(100000 + Math.random() * 900000)}`);
                  setCcAmount('500000');
                  setCcStart(new Date().toISOString().substring(0, 10));
                  setCcEnd(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10));
                  setCcStatus('active');
                  setCcDetails('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: clientDetailSubTab === 'contracts' ? 'var(--accent-neon)' : 'var(--text-muted)',
                  borderBottom: clientDetailSubTab === 'contracts' ? '2px solid var(--accent-neon)' : 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                📄 {t('clientContracts', language)}
              </button>
              <button 
                onClick={() => {
                  setClientDetailSubTab('crm');
                  setAiTemplate('payment_delay');
                  setAiChannel('Telegram');
                  setAiText('');
                  setAiCustomNotes('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: clientDetailSubTab === 'crm' ? 'var(--accent-neon)' : 'var(--text-muted)',
                  borderBottom: clientDetailSubTab === 'crm' ? '2px solid var(--accent-neon)' : 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                💬 {t('aiMessages', language)}
              </button>
            </div>

            {/* Sub-tab 1: Fitness & Health Information */}
            {clientDetailSubTab === 'info' && (
              <>
                {/* Profile Overview Card */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-glow)', fontSize: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: '#000' }}>👤</div>
                    <h3 style={{ fontSize: '20px' }}>{selectedClient.user?.fullName}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>{selectedClient.user?.email}</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', borderTop: '1px solid var(--border-glass)', paddingTop: '20px', fontSize: '13px', textAlign: 'left' }}>
                      <div><strong>{t('phone', language)}:</strong> {selectedClient.user?.phone}</div>
                      <div><strong>{t('dob', language)}:</strong> {selectedClient.user?.dateOfBirth || t('unassigned', language)}</div>
                      <div><strong>{t('gender', language)}:</strong> {selectedClient.user?.gender === 'male' ? t('male', language) : t('female', language)}</div>
                      <div><strong>{t('emergencyContact', language)}:</strong> {selectedClient.emergencyContact || '—'}</div>
                    </div>
                  </div>

                  {/* Health Metrics & Target Goals */}
                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3>{t('healthMetrics', language)}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('height', language)}</div>
                        <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{selectedClient.height || '—'}</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('weight', language)}</div>
                        <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{selectedClient.weight || '—'}</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('bmi', language)}</div>
                        <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--accent-neon)' }}>{selectedClient.bmi || '—'}</div>
                      </div>
                    </div>

                    <div style={{ marginTop: '10px' }}>
                      <strong>{t('fitnessGoal', language)}:</strong>
                      <p style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '14px', background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--accent-neon)' }}>
                        {selectedClient.goal || '—'}
                      </p>
                    </div>

                    <div>
                      <strong>{t('medicalConditions', language)}:</strong>
                      <p style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '14px' }}>
                        {selectedClient.medicalConditions || '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Active Memberships */}
                <div className="glass-card">
                  <h3>💳 {t('memberships', language)}</h3>
                  <div className="table-wrapper">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>{t('memberships', language)}</th>
                          <th>{t('date', language)}</th>
                          <th>{t('amount', language)}</th>
                          <th>{t('status', language)}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedClient.memberships?.length === 0 ? (
                          <tr>
                            <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                              {t('noActiveMembership', language)}
                            </td>
                          </tr>
                        ) : (
                          selectedClient.memberships?.map((cm: any) => (
                            <tr key={cm.id}>
                              <td style={{ fontWeight: '600' }}>{cm.membership?.name}</td>
                              <td>{new Date(cm.startDate).toLocaleDateString()} - {new Date(cm.endDate).toLocaleDateString()}</td>
                              <td>{cm.pricePaid?.toLocaleString()} UZS</td>
                              <td>
                                <span className={`badge ${cm.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                                  {cm.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Workouts History */}
                <div className="glass-card">
                  <h3>📅 {t('workoutHistory', language)}</h3>
                  <div className="table-wrapper">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>{t('date', language)}</th>
                          <th>{t('workoutType', language)}</th>
                          <th>{t('duration', language)}</th>
                          <th>{t('trainer', language)}</th>
                          <th>{t('notes', language)}</th>
                          <th>{t('status', language)}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedClient.workouts?.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                              {t('noWorkoutsYet', language)}
                            </td>
                          </tr>
                        ) : (
                          selectedClient.workouts?.map((w: any) => (
                            <tr key={w.id}>
                              <td>{new Date(w.scheduledDate).toLocaleString()}</td>
                              <td style={{ fontWeight: '600' }}>{w.workoutType}</td>
                              <td>{w.durationMinutes} min</td>
                              <td>{w.trainer?.user?.fullName || '—'}</td>
                              <td>{w.notes || '—'}</td>
                              <td>
                                <span className={`badge ${w.status === 'completed' ? 'badge-success' : w.status === 'scheduled' ? 'badge-info' : 'badge-danger'}`}>
                                  {w.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Physical Activity Logs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  {/* Daily Food Log */}
                  <div className="glass-card">
                    <h3>🍎 {t('nutrition', language)}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto' }}>
                      {selectedClient.foodLogs?.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Ovqatlanish kundaligi bo'sh</p>
                      ) : (
                        selectedClient.foodLogs?.map((fl: any) => {
                          let items = [];
                          try {
                            items = JSON.parse(fl.foodItems);
                          } catch (e) {
                            items = fl.foodItems || [];
                          }
                          return (
                            <div key={fl.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                                <span>{new Date(fl.trackingDate).toLocaleDateString()} ({t(fl.mealType, language)})</span>
                                <span style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>{fl.totalCalories} kkal</span>
                              </div>
                              <div style={{ fontSize: '13px' }}>
                                {items.map((it: any, idx: number) => (
                                  <span key={idx} style={{ marginRight: '8px' }}>• {it.name} ({it.qty})</span>
                                ))}
                              </div>
                              <div style={{ display: 'flex', gap: '10px', fontSize: '11px', marginTop: '6px', color: 'var(--text-muted)' }}>
                                <span>P: {fl.protein}g</span>
                                <span>C: {fl.carbs}g</span>
                                <span>F: {fl.fat}g</span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Physical Activity Tracker */}
                  <div className="glass-card">
                    <h3>🏃 {t('analytics', language)}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto' }}>
                      {selectedClient.activityLogs?.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Jismoniy faollik kundaligi bo'sh</p>
                      ) : (
                        selectedClient.activityLogs?.map((al: any) => (
                          <div key={al.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                              <span>{new Date(al.activityDate).toLocaleDateString()}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', fontSize: '13px' }}>
                              <div>👟 Steps: <b>{al.steps?.toLocaleString() || '—'}</b></div>
                              <div>🔥 Calories: <b>{al.caloriesBurned?.toLocaleString() || '—'}</b></div>
                              <div>⏱️ Active: <b>{al.activeMinutes ? `${al.activeMinutes} min` : '—'}</b></div>
                              <div>😴 Sleep: <b>{al.sleepHours ? `${al.sleepHours} hrs` : '—'}</b></div>
                              <div>❤️ Puls: <b>{al.heartRate ? `${al.heartRate} bpm` : '—'}</b></div>
                              <div>🩸 Bosim: <b>{al.bloodPressure || '—'}</b></div>
                              <div>💨 SpO2: <b>{al.oxygenLevel ? `${al.oxygenLevel}%` : '—'}</b></div>
                            </div>
                            {al.notes && <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', fontStyle: 'italic' }}>"{al.notes}"</div>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Sub-tab 2: Client Contracts */}
            {clientDetailSubTab === 'contracts' && (
              <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3>📄 {t('clientContracts', language)}</h3>
                  <button className="btn-primary" onClick={() => setClientContractModalOpen(true)}>
                    ➕ {t('addClientContract', language)}
                  </button>
                </div>

                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>{t('contractNumber', language)}</th>
                        <th>{t('title', language)}</th>
                        <th>{t('amount', language)}</th>
                        <th>{t('date', language)}</th>
                        <th>{t('status', language)}</th>
                        <th>{t('description', language)}</th>
                        <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!selectedClient.contracts || selectedClient.contracts.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            Ushbu mijoz bilan hali shartnomalar imzolanmagan
                          </td>
                        </tr>
                      ) : (
                        selectedClient.contracts.map((c: any) => (
                          <tr key={c.id}>
                            <td style={{ fontWeight: 'bold' }}>{c.contractNumber}</td>
                            <td>{c.title}</td>
                            <td style={{ color: 'var(--accent-neon)' }}>{c.amount?.toLocaleString()} UZS</td>
                            <td>{new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}</td>
                            <td>
                              <span className={`badge ${
                                c.status === 'active' ? 'badge-success' : c.status === 'terminated' ? 'badge-danger' : 'badge-info'
                              }`}>
                                {c.status}
                              </span>
                            </td>
                            <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {c.details || '—'}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteClientContract(c.id)}>
                                🗑️ {t('delete', language)}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {clientDetailSubTab === 'contracts' && clientContractModalOpen && (
              <div className="modal-overlay">
                <div className="glass-card modal-content" style={{ maxWidth: '500px' }}>
                  <div className="modal-header">
                    <h3>📄 {t('addClientContract', language)}</h3>
                    <button type="button" className="close-btn" onClick={() => setClientContractModalOpen(false)}>×</button>
                  </div>
                  <form onSubmit={handleSaveClientContract} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                    <div>
                      <label className="glow-label">{t('title', language)}</label>
                      <input type="text" required className="glow-input" value={ccTitle} onChange={(e) => setCcTitle(e.target.value)} placeholder="Yillik a'zolik shartnomasi" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label className="glow-label">{t('contractNumber', language)}</label>
                        <input type="text" required className="glow-input" value={ccNumber} onChange={(e) => setCcNumber(e.target.value)} />
                      </div>
                      <div>
                        <label className="glow-label">{t('amount', language)}</label>
                        <input type="number" required className="glow-input" value={ccAmount} onChange={(e) => setCcAmount(e.target.value)} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label className="glow-label">Boshlanish sanasi</label>
                        <input type="date" required className="glow-input" value={ccStart} onChange={(e) => setCcStart(e.target.value)} />
                      </div>
                      <div>
                        <label className="glow-label">Tugash sanasi</label>
                        <input type="date" required className="glow-input" value={ccEnd} onChange={(e) => setCcEnd(e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label className="glow-label">{t('status', language)}</label>
                      <select className="glow-input" value={ccStatus} onChange={(e) => setCcStatus(e.target.value)}>
                        <option value="active">Active</option>
                        <option value="terminated">Terminated</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    <div>
                      <label className="glow-label">{t('description', language)}</label>
                      <textarea className="glow-input" rows={3} value={ccDetails} onChange={(e) => setCcDetails(e.target.value)} placeholder="Shartnoma shartlari..."></textarea>
                    </div>
                    <div className="modal-actions" style={{ marginTop: '10px' }}>
                      <button type="button" className="btn-secondary" onClick={() => setClientContractModalOpen(false)}>
                        {t('cancelBtn', language)}
                      </button>
                      <button type="submit" className="btn-primary">
                        {t('save', language)}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Sub-tab 3: CRM & AI Auto Messages Integration */}
            {clientDetailSubTab === 'crm' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px' }}>
                {/* AI Generator Panel */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h3 style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>🤖 {t('aiMessages', language)}</h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label className="glow-label">Alohida ijtimoiy tarmoq / kanal</label>
                      <select className="glow-input" value={aiChannel} onChange={(e) => setAiChannel(e.target.value)}>
                        <option value="Telegram">Telegram API</option>
                        <option value="SMS">SMS Gateway</option>
                        <option value="WhatsApp">WhatsApp Business</option>
                      </select>
                    </div>

                    <div>
                      <label className="glow-label">{t('templateType', language)}</label>
                      <select className="glow-input" value={aiTemplate} onChange={(e) => setAiTemplate(e.target.value)}>
                        <option value="payment_delay">To'lov kechikishi (Payment Delay)</option>
                        <option value="new_course">Yangi kurs ochilishi (New Course)</option>
                        <option value="custom">Maxsus xabar (Custom Message)</option>
                      </select>
                    </div>

                    {aiTemplate === 'custom' && (
                      <div>
                        <label className="glow-label">Maxsus eslatmalar / AI uchun izoh</label>
                        <textarea 
                          className="glow-input" 
                          rows={2} 
                          value={aiCustomNotes} 
                          onChange={(e) => setAiCustomNotes(e.target.value)} 
                          placeholder="Mijozga aytmoqchi bo'lgan maxsus taklifingiz..."
                        ></textarea>
                      </div>
                    )}

                    <button 
                      className="btn-secondary" 
                      style={{ width: '100%', borderColor: 'var(--accent-neon)', color: 'var(--accent-neon)' }} 
                      onClick={handleGenerateAiMessage}
                      disabled={aiGenerating}
                    >
                      {aiGenerating ? 'AI ishlamoqda...' : '✨ AI orqali xabar matnini tuzish'}
                    </button>

                    {aiText && (
                      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                        <div>
                          <label className="glow-label">Generatsiya qilingan xabar matni (tahrirlashingiz mumkin)</label>
                          <textarea 
                            className="glow-input" 
                            rows={8} 
                            value={aiText} 
                            onChange={(e) => setAiText(e.target.value)}
                            style={{ fontFamily: 'Inter', fontSize: '13px', lineHeight: '1.5' }}
                          ></textarea>
                        </div>

                        <button className="btn-primary" style={{ width: '100%' }} onClick={handleSendSocialMessage}>
                          🚀 {t('sendMockMessage', language)} ({aiChannel})
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Message Log history */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h3 style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>📜 Xabarlar Tarixi</h3>
                  <div style={{ overflowY: 'auto', maxHeight: '550px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {!selectedClient.messageLogs || selectedClient.messageLogs.length === 0 ? (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
                        Ushbu mijozga hali avtomatik xabarlar yuborilmagan
                      </div>
                    ) : (
                      selectedClient.messageLogs.map((log: any) => (
                        <div 
                          key={log.id} 
                          style={{ 
                            background: 'rgba(255,255,255,0.01)', 
                            border: '1px solid var(--border-glass)', 
                            padding: '16px', 
                            borderRadius: 'var(--radius-md)', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: '10px' 
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <span className="badge badge-info">{log.channel}</span>
                              <span className="badge badge-warning" style={{ fontSize: '10px' }}>
                                {log.templateType === 'payment_delay' ? 'To\'lov' : log.templateType === 'new_course' ? 'Kurs' : 'Maxsus'}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px', color: 'var(--text-muted)' }}>
                              <span>{new Date(log.createdAt).toLocaleString()}</span>
                              <span className={`badge ${log.sentStatus === 'sent' ? 'badge-success' : 'badge-danger'}`}>
                                {log.sentStatus === 'sent' ? 'Yuborildi' : 'Xato'}
                              </span>
                            </div>
                          </div>
                          <div style={{ fontSize: '13px', whiteSpace: 'pre-wrap', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                            {log.messageText}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. Memberships Management Tab */}
        {activeTab === 'memberships' && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>{t('memberships', language)}</h3>
              <button className="btn-primary" onClick={openCreateMembership}>
                ➕ {t('createMembership', language)}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {memberships.map(m => (
                <div key={m.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', border: m.isActive ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                      <h4 style={{ fontSize: '20px', color: '#FFFFFF' }}>{m.name}</h4>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t('durationDays', language)}: {m.durationDays}</span>
                    </div>
                    <span className={`badge ${m.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {m.isActive ? t('active', language) : t('inactive', language)}
                    </span>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', flexGrow: 1 }}>{m.description}</p>

                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--accent-neon)', fontFamily: 'Outfit' }}>
                      {m.price.toLocaleString()} UZS
                    </div>
                  </div>

                  {m.features && m.features.length > 0 && (
                    <div style={{ marginBottom: '24px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{t('features', language)}:</span>
                      <ul style={{ listStyle: 'none', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                        {m.features.map((feat: string, idx: number) => (
                          <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ color: 'var(--accent-neon)' }}>✓</span> {feat}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <button className="btn-secondary" style={{ flexGrow: 1, padding: '10px' }} onClick={() => openEditMembership(m)}>
                      ✏️ {t('edit', language)}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Finance Section Tab */}
        {activeTab === 'finance' && (
          <div className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top Sub-tabs for Finance */}
            <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '16px' }}>
              <button 
                type="button"
                className={`btn-secondary ${financeSubTab === 'transactions' ? 'btn-primary' : ''}`}
                onClick={() => setFinanceSubTab('transactions')}
                style={{ padding: '10px 20px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                💼 Tranzaksiyalar (Kirim/Chiqim)
              </button>
              <button 
                type="button"
                className={`btn-secondary ${financeSubTab === 'reports' ? 'btn-primary' : ''}`}
                onClick={() => {
                  setFinanceSubTab('reports');
                  loadTrainerFinanceStats();
                }}
                style={{ padding: '10px 20px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                📊 Hisobotlar bo‘limi
              </button>
            </div>

            {/* Sub-tab 1: Transactions Section */}
            {financeSubTab === 'transactions' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      type="button" 
                      className={`btn-secondary ${transactionType === 'income' ? 'btn-primary' : ''}`}
                      onClick={() => setTransactionType('income')}
                      style={{ padding: '6px 14px', fontSize: '13px' }}
                    >
                      📥 Kirimlar
                    </button>
                    <button 
                      type="button" 
                      className={`btn-secondary ${transactionType === 'expenses' ? 'btn-primary' : ''}`}
                      onClick={() => setTransactionType('expenses')}
                      style={{ padding: '6px 14px', fontSize: '13px' }}
                    >
                      📤 Chiqimlar
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button 
                      className="btn-secondary" 
                      onClick={() => handleExportPDF(transactionType)}
                      style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      📄 PDF yuklab olish
                    </button>
                    {transactionType === 'expenses' && (
                      <button className="btn-primary" onClick={() => {
                        setExAmount('');
                        setExCategory('Rent');
                        setExDescription('');
                        setExDate(new Date().toISOString().substring(0, 10)); // YYYY-MM-DD
                        setExpenseModalOpen(true);
                      }}>
                        ➕ Yangi chiqim
                      </button>
                    )}
                  </div>
                </div>

                {transactionType === 'income' ? (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h4>💵 Kirim tranzaksiyalari (To‘lovlar tarixi)</h4>
                      <div className="badge badge-success" style={{ fontSize: '13px', padding: '6px 12px' }}>
                        Jami kirim: {stats.totalRevenue ? stats.totalRevenue.toLocaleString() : 0} UZS
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Mijoz</th>
                            <th>Summa (UZS)</th>
                            <th>To‘lov turi</th>
                            <th>Tranzaksiya ID</th>
                            <th>Izoh</th>
                            <th>Sana</th>
                            <th>Holati</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.length === 0 ? (
                            <tr>
                              <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                Kirimlar topilmadi
                              </td>
                            </tr>
                          ) : (
                            payments.map(p => (
                              <tr key={p.id}>
                                <td style={{ fontWeight: '600' }}>{p.client?.user?.fullName || 'Noma\'lum'}</td>
                                <td style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>{p.amount.toLocaleString()} UZS</td>
                                <td>{p.paymentType}</td>
                                <td style={{ fontFamily: 'monospace' }}>{p.transactionId || '—'}</td>
                                <td>{p.description || '—'}</td>
                                <td>{new Date(p.paymentDate).toLocaleString()}</td>
                                <td>
                                  <span className={`badge ${
                                    p.status === 'successful' ? 'badge-success' : p.status === 'pending' ? 'badge-warning' : 'badge-danger'
                                  }`}>
                                    {p.status === 'successful' ? t('successful', language) : p.status === 'pending' ? t('pending', language) : t('failed', language)}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h4>💸 Chiqim tranzaksiyalari</h4>
                      <div className="badge badge-danger" style={{ fontSize: '13px', padding: '6px 12px' }}>
                        Jami chiqim: {expenses.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} UZS
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Kategoriya</th>
                            <th>Summa (UZS)</th>
                            <th>Tavsif</th>
                            <th>Sana</th>
                            <th style={{ textAlign: 'right' }}>Amallar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expenses.length === 0 ? (
                            <tr>
                              <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                Chiqimlar topilmadi
                              </td>
                            </tr>
                          ) : (
                            expenses.map(ex => (
                              <tr key={ex.id}>
                                <td style={{ fontWeight: '600' }}>{ex.category}</td>
                                <td style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>{ex.amount.toLocaleString()} UZS</td>
                                <td>{ex.description || '—'}</td>
                                <td>{new Date(ex.expenseDate).toLocaleDateString()}</td>
                                <td style={{ textAlign: 'right' }}>
                                  <button 
                                    className="btn-danger" 
                                    style={{ padding: '6px 12px', fontSize: '12px' }}
                                    onClick={() => handleDeleteExpense(ex.id)}
                                  >
                                    🗑️ {t('delete', language)}
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 2: Reports Section */}
            {financeSubTab === 'reports' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button 
                      type="button" 
                      className={`btn-secondary ${reportsTab === 'financialSummary' || reportsTab === 'expensesList' && false ? 'btn-primary' : reportsTab === 'financialSummary' ? 'btn-primary' : ''}`}
                      onClick={() => setReportsTab('financialSummary')}
                      style={{ padding: '6px 14px', fontSize: '13px' }}
                    >
                      📈 Umumiy Balans
                    </button>
                    <button 
                      type="button" 
                      className={`btn-secondary ${reportsTab === 'expensesList' ? 'btn-primary' : ''}`}
                      onClick={() => setReportsTab('expensesList')}
                      style={{ padding: '6px 14px', fontSize: '13px' }}
                    >
                      🧾 Xarajatlar Tahlili
                    </button>
                    <button 
                      type="button" 
                      className={`btn-secondary ${reportsTab === 'paymentTypes' ? 'btn-primary' : ''}`}
                      onClick={() => setReportsTab('paymentTypes')}
                      style={{ padding: '6px 14px', fontSize: '13px' }}
                    >
                      💳 Kirim Turlari Tahlili
                    </button>
                    <button 
                      type="button" 
                      className={`btn-secondary ${reportsTab === 'staffSalaries' ? 'btn-primary' : ''}`}
                      onClick={() => setReportsTab('staffSalaries')}
                      style={{ padding: '6px 14px', fontSize: '13px' }}
                    >
                      👥 Xodimlar Oyliklari va Ish Vaqti
                    </button>
                  </div>
                  <div>
                    <button 
                      className="btn-secondary" 
                      onClick={() => {
                        let docType = 'financial_summary';
                        if (reportsTab === 'expensesList') docType = 'category_summary';
                        else if (reportsTab === 'paymentTypes') docType = 'payment_types_summary';
                        else if (reportsTab === 'staffSalaries') docType = 'staff_salaries';
                        handleExportPDF(docType);
                      }}
                      style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      📄 PDF yuklab olish
                    </button>
                  </div>
                </div>

                {reportsTab === 'financialSummary' && (
                  <div>
                    <h4 style={{ marginBottom: '16px' }}>📈 Tizimning umumiy moliyaviy balansi (Jadval shaklida)</h4>
                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Ko‘rsatkich nomi</th>
                            <th>Qiymat (UZS / Soni)</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td style={{ fontWeight: '600' }}>Jami Kirim (Abonementlar & To'lovlar)</td>
                            <td style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>
                              {payments.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} UZS
                            </td>
                          </tr>
                          <tr>
                            <td style={{ fontWeight: '600' }}>Jami Chiqim (Xarajatlar & Oyliklar)</td>
                            <td style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>
                              {expenses.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} UZS
                            </td>
                          </tr>
                          <tr style={{ background: 'rgba(255,255,255,0.03)', fontWeight: 'bold' }}>
                            <td style={{ fontWeight: '600' }}>Sofi Foyda / Zarar</td>
                            <td style={{ 
                              color: (payments.reduce((acc, curr) => acc + curr.amount, 0) - expenses.reduce((acc, curr) => acc + curr.amount, 0)) >= 0 ? 'var(--accent-neon)' : 'var(--accent-pink)', 
                              fontWeight: 'bold' 
                            }}>
                              {(payments.reduce((acc, curr) => acc + curr.amount, 0) - expenses.reduce((acc, curr) => acc + curr.amount, 0)).toLocaleString()} UZS
                            </td>
                          </tr>
                          <tr>
                            <td>Kirim tranzaksiyalari soni</td>
                            <td>{payments.length} ta</td>
                          </tr>
                          <tr>
                            <td>Chiqim tranzaksiyalari soni</td>
                            <td>{expenses.length} ta</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {reportsTab === 'expensesList' && (
                  <div>
                    <h4 style={{ marginBottom: '16px' }}>📊 Nimaga qancha sarflanganligi bo‘yicha hisobot (Xarajatlar tahlili)</h4>
                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Kategoriya</th>
                            <th>Umumiy sarflangan summa (UZS)</th>
                            <th>Ulush (%)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(
                            expenses.reduce((acc: any, curr: any) => {
                              acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
                              return acc;
                            }, {})
                          ).length === 0 ? (
                            <tr>
                              <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                Ma'lumot topilmadi
                              </td>
                            </tr>
                          ) : (
                            Object.entries(
                              expenses.reduce((acc: any, curr: any) => {
                                acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
                                return acc;
                              }, {})
                            ).map(([cat, total]: any) => {
                              const totalAll = expenses.reduce((acc, curr) => acc + curr.amount, 0) || 1;
                              const percentage = Math.round((total / totalAll) * 100);
                              return (
                                <tr key={cat}>
                                  <td style={{ fontWeight: '600' }}>{cat}</td>
                                  <td style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>{total.toLocaleString()} UZS</td>
                                  <td>{percentage}%</td>
                                </tr>
                              );
                            })
                          )}
                          <tr style={{ background: 'rgba(255,255,255,0.05)', fontWeight: 'bold' }}>
                            <td>Jami xarajatlar:</td>
                            <td style={{ color: 'var(--accent-pink)' }}>
                              {expenses.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} UZS
                            </td>
                            <td>100%</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {reportsTab === 'paymentTypes' && (
                  <div>
                    <h4 style={{ marginBottom: '16px' }}>💳 To‘lov turlari (Payme, Click, Naqd va h.k.) bo‘yicha kirim tahlili</h4>
                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>To‘lov usuli</th>
                            <th>Jami tushum (UZS)</th>
                            <th>Ulush (%)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(
                            payments.reduce((acc: any, curr: any) => {
                              acc[curr.paymentType] = (acc[curr.paymentType] || 0) + curr.amount;
                              return acc;
                            }, {})
                          ).length === 0 ? (
                            <tr>
                              <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                Ma'lumot topilmadi
                              </td>
                            </tr>
                          ) : (
                            Object.entries(
                              payments.reduce((acc: any, curr: any) => {
                                acc[curr.paymentType] = (acc[curr.paymentType] || 0) + curr.amount;
                                return acc;
                              }, {})
                            ).map(([type, total]: any) => {
                              const totalAll = payments.reduce((acc, curr) => acc + curr.amount, 0) || 1;
                              const percentage = Math.round((total / totalAll) * 100);
                              return (
                                <tr key={type}>
                                  <td style={{ fontWeight: '600' }}>{type}</td>
                                  <td style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>{total.toLocaleString()} UZS</td>
                                  <td>{percentage}%</td>
                                </tr>
                              );
                            })
                          )}
                          <tr style={{ background: 'rgba(255,255,255,0.05)', fontWeight: 'bold' }}>
                            <td>Jami kirim:</td>
                            <td style={{ color: 'var(--accent-neon)' }}>
                              {payments.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} UZS
                            </td>
                            <td>100%</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {reportsTab === 'staffSalaries' && (
                  <div>
                    <h4 style={{ marginBottom: '16px' }}>👥 Xodimlar (Murabbiylar) oyliklari va ishlagan soatlari</h4>
                    <div className="table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Xodim (Murabbiy)</th>
                            <th>Soatbay narxi (UZS)</th>
                            <th>Bajarilgan mashg‘ulotlar</th>
                            <th>Jami ishlagan soati</th>
                            <th>Hisoblangan oylik</th>
                            <th style={{ textAlign: 'right' }}>Amallar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trainerFinanceStats.length === 0 ? (
                            <tr>
                              <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                Murabbiylar topilmadi
                              </td>
                            </tr>
                          ) : (
                            trainerFinanceStats.map(t => (
                              <tr key={t.id}>
                                <td style={{ fontWeight: '600' }}>{t.fullName}</td>
                                <td>{t.pricePerHour?.toLocaleString() || 0} UZS / soat</td>
                                <td>{t.completedWorkouts} ta</td>
                                <td style={{ color: 'var(--accent-neon)' }}>{t.totalHours} soat</td>
                                <td style={{ fontWeight: 'bold', color: 'var(--accent-neon)' }}>{t.estimatedSalary?.toLocaleString()} UZS</td>
                                <td style={{ textAlign: 'right' }}>
                                  <button 
                                    className="btn-primary" 
                                    style={{ padding: '6px 12px', fontSize: '12px' }}
                                    onClick={() => {
                                      if (window.confirm(`Xodim ${t.fullName} uchun ${t.estimatedSalary.toLocaleString()} UZS oylik to'lovini amalga oshirmoqchimisiz?`)) {
                                        api.admin.createExpense({
                                          amount: t.estimatedSalary,
                                          category: 'Salary',
                                          description: `Oylik to'lovi: ${t.fullName} (${t.totalHours} soat uchun)`,
                                          expenseDate: new Date().toISOString().substring(0, 10)
                                        }).then(res => {
                                          if (res.success) {
                                            alert('Oylik to\'lovi muvaffaqiyatli hisobga olindi!');
                                            loadExpenses();
                                            loadStats();
                                          }
                                        }).catch(err => {
                                          alert(err.message || 'Xatolik yuz berdi');
                                        });
                                      }
                                    }}
                                    disabled={t.estimatedSalary === 0}
                                  >
                                    💵 Oylik to‘lash
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 7. CRM & Leads Management Tab */}
        {activeTab === 'crm' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* CRM Sub Tab Bar */}
            <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>
              <button 
                onClick={() => setCrmSubTab('pipeline')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: crmSubTab === 'pipeline' ? 'var(--accent-neon)' : 'var(--text-muted)',
                  borderBottom: crmSubTab === 'pipeline' ? '2px solid var(--accent-neon)' : 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                📊 Sotuv Voronkasi (Pipeline)
              </button>
              <button 
                onClick={() => {
                  setCrmSubTab('stats');
                  loadCrmStats();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: crmSubTab === 'stats' ? 'var(--accent-neon)' : 'var(--text-muted)',
                  borderBottom: crmSubTab === 'stats' ? '2px solid var(--accent-neon)' : 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                📈 CRM Dashboard Ko'rsatkichlari
              </button>
              <button 
                onClick={() => {
                  setCrmSubTab('leaderboard');
                  loadLeaderboard();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: crmSubTab === 'leaderboard' ? 'var(--accent-neon)' : 'var(--text-muted)',
                  borderBottom: crmSubTab === 'leaderboard' ? '2px solid var(--accent-neon)' : 'none',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}
              >
                🏆 Gamifikatsiya & Reyting
              </button>
            </div>

            {crmSubTab === 'pipeline' && (
              <>
                {/* Top row: Header, Broadcast form, and Add lead btn */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '24px' }}>
                  {/* Add Lead and Stats */}
                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <h3 style={{ marginBottom: '8px' }}>{t('crmSales', language)}</h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                        {t('crmDesc', language)}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button type="button" className="btn-primary" onClick={openCreateLead} style={{ flexGrow: 1 }}>
                        ➕ {t('newLead', language)}
                      </button>
                      <button type="button" className="btn-secondary" onClick={loadLeads}>
                        🔄 {t('refresh', language)}
                      </button>
                    </div>
                  </div>

                  {/* Broadcast Notice Form */}
                  <form onSubmit={handleSendBroadcast} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <h4 style={{ fontSize: '16px' }}>📢 {t('broadcastTitle', language)}</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                      <input
                        type="text"
                        className="glow-input"
                        placeholder={t('broadcastSubject', language)}
                        value={bTitle}
                        onChange={(e) => setBTitle(e.target.value)}
                        required
                      />
                      <input
                        type="text"
                        className="glow-input"
                        placeholder={t('broadcastPlaceholder', language)}
                        value={bMessage}
                        onChange={(e) => setBMessage(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn-primary" style={{ padding: '8px 16px', alignSelf: 'flex-end' }}>
                      {t('submit', language)} 🚀
                    </button>
                  </form>
                </div>

                {/* Kanban Board */}
                <div className="glass-card">
                  <h3 style={{ marginBottom: '16px' }}>{t('kanbanBoard', language)}</h3>
                  <div className="kanban-board">
                    {/* Column: Yangi (new) */}
                    <div className="kanban-column">
                      <div className="kanban-column-header">
                        <span className="kanban-column-title">📥 {t('newStatus', language)}</span>
                        <span className="kanban-column-count">
                          {leads.filter(l => l.status === 'new').length}
                        </span>
                      </div>
                      <div className="kanban-cards-container">
                        {leads.filter(l => l.status === 'new').map(ld => (
                          <div key={ld.id} className="kanban-card">
                            <div className="kanban-card-title">{ld.fullName}</div>
                            <div className="kanban-card-meta">
                              <span>📞 {ld.phone}</span>
                              {ld.email && <span>📧 {ld.email}</span>}
                              <span>{t('source', language)}: <b>{ld.source}</b></span>
                              {ld.notes && <span style={{ fontStyle: 'italic', fontSize: '11px', color: '#888' }}>"{ld.notes}"</span>}
                              {ld.assignedTo && (
                                <span style={{ fontSize: '11px', color: 'var(--accent-neon)', marginTop: '4px' }}>
                                  👤 {t('assignedTrainer', language)}: <b>{getTrainerName(ld.assignedTo)}</b>
                                </span>
                              )}
                            </div>
                            <div className="kanban-card-actions">
                              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleUpdateLeadStatus(ld, 'contacted')}>➡️ {t('contactedStatus', language)}</button>
                              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => openEditLead(ld)}>✏️</button>
                              <button type="button" className="btn-danger" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleDeleteLead(ld.id)}>🗑️</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column: Bog'lanilgan (contacted) */}
                    <div className="kanban-column">
                      <div className="kanban-column-header">
                        <span className="kanban-column-title">📞 {t('contactedStatus', language)}</span>
                        <span className="kanban-column-count">
                          {leads.filter(l => l.status === 'contacted').length}
                        </span>
                      </div>
                      <div className="kanban-cards-container">
                        {leads.filter(l => l.status === 'contacted').map(ld => (
                          <div key={ld.id} className="kanban-card">
                            <div className="kanban-card-title">{ld.fullName}</div>
                            <div className="kanban-card-meta">
                              <span>📞 {ld.phone}</span>
                              {ld.notes && <span style={{ fontStyle: 'italic', fontSize: '11px', color: '#888' }}>"{ld.notes}"</span>}
                              {ld.assignedTo && (
                                <span style={{ fontSize: '11px', color: 'var(--accent-neon)', marginTop: '4px' }}>
                                  👤 {t('assignedTrainer', language)}: <b>{getTrainerName(ld.assignedTo)}</b>
                                </span>
                              )}
                            </div>
                            <div className="kanban-card-actions">
                              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleUpdateLeadStatus(ld, 'trial_scheduled')}>➡️ {t('trialScheduledStatus', language)}</button>
                              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => openEditLead(ld)}>✏️</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column: Sinov mashg'uloti (trial_scheduled) */}
                    <div className="kanban-column">
                      <div className="kanban-column-header">
                        <span className="kanban-column-title">📅 {t('trialScheduledStatus', language)}</span>
                        <span className="kanban-column-count">
                          {leads.filter(l => l.status === 'trial_scheduled').length}
                        </span>
                      </div>
                      <div className="kanban-cards-container">
                        {leads.filter(l => l.status === 'trial_scheduled').map(ld => (
                          <div key={ld.id} className="kanban-card">
                            <div className="kanban-card-title">{ld.fullName}</div>
                            <div className="kanban-card-meta">
                              <span>📞 {ld.phone}</span>
                              {ld.notes && <span style={{ fontStyle: 'italic', fontSize: '11px', color: '#888' }}>"{ld.notes}"</span>}
                              {ld.assignedTo && (
                                <span style={{ fontSize: '11px', color: 'var(--accent-neon)', marginTop: '4px' }}>
                                  👤 {t('assignedTrainer', language)}: <b>{getTrainerName(ld.assignedTo)}</b>
                                </span>
                              )}
                            </div>
                            <div className="kanban-card-actions">
                              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleUpdateLeadStatus(ld, 'converted')}>🎉 {t('convertedStatus', language)}</button>
                              <button type="button" className="btn-danger" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleUpdateLeadStatus(ld, 'lost')}>{t('lostStatus', language)}</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column: Sotib olganlar (converted) / Rad etganlar (lost) */}
                    <div className="kanban-column">
                      <div className="kanban-column-header">
                        <span className="kanban-column-title">✅ {t('completed', language)}</span>
                        <span className="kanban-column-count">
                          {leads.filter(l => ['converted', 'lost'].includes(l.status)).length}
                        </span>
                      </div>
                      <div className="kanban-cards-container">
                        {leads.filter(l => ['converted', 'lost'].includes(l.status)).map(ld => (
                          <div key={ld.id} className="kanban-card" style={{ borderLeft: ld.status === 'converted' ? '4px solid var(--color-success)' : '4px solid var(--color-danger)' }}>
                            <div className="kanban-card-title">{ld.fullName}</div>
                            <div className="kanban-card-meta">
                              <span className={`badge ${ld.status === 'converted' ? 'badge-success' : 'badge-danger'}`}>
                                {ld.status === 'converted' ? t('convertedStatus', language) : t('lostStatus', language)}
                              </span>
                              <span>📞 {ld.phone}</span>
                              {ld.assignedTo && (
                                <span style={{ fontSize: '11px', color: 'var(--accent-neon)', marginTop: '4px' }}>
                                  👤 {t('assignedTrainer', language)}: <b>{getTrainerName(ld.assignedTo)}</b>
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feedbacks Grid */}
                <div className="glass-card">
                  <h3 style={{ marginBottom: '16px' }}>💬 {t('feedbackTitle', language)}</h3>
                  <div className="feedback-grid">
                    {feedbacks.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)' }}>{t('feedbackEmpty', language)}</p>
                    ) : (
                      feedbacks.map(fb => (
                        <div key={fb.id} className="feedback-row-card">
                          <div className="feedback-row-header">
                            <span style={{ fontWeight: '700', fontSize: '14px' }}>{fb.clientName}</span>
                            <span className="feedback-stars-display">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                          </div>
                          {fb.trainerName && (
                            <div style={{ fontSize: '12px', color: 'var(--accent-neon)', marginBottom: '8px' }}>
                              {t('trainer', language)}: <b>{fb.trainerName}</b>
                            </div>
                          )}
                          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                            "{fb.comment || 'Fikr yozilmagan'}"
                          </p>
                          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)', marginTop: '8px', textAlign: 'right' }}>
                            {new Date(fb.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {crmSubTab === 'stats' && crmStats && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="stats-grid">
                  <div className="glass-card stat-card">
                    <div className="stat-info">
                      <span className="stat-label">Retention Rate</span>
                      <span className="stat-val">{crmStats.client_retention_rate}%</span>
                    </div>
                    <div className="stat-icon">🔄</div>
                  </div>
                  <div className="glass-card stat-card">
                    <div className="stat-info">
                      <span className="stat-label">Conversion Rate</span>
                      <span className="stat-val">{crmStats.conversion_rate}%</span>
                    </div>
                    <div className="stat-icon">📈</div>
                  </div>
                  <div className="glass-card stat-card">
                    <div className="stat-info">
                      <span className="stat-label">Churn Rate</span>
                      <span className="stat-val" style={{ color: 'var(--accent-pink)' }}>{crmStats.client_churn_rate}%</span>
                    </div>
                    <div className="stat-icon">⚠️</div>
                  </div>
                  <div className="glass-card stat-card">
                    <div className="stat-info">
                      <span className="stat-label">Revenue / Client</span>
                      <span className="stat-val">{crmStats.revenue_per_client?.toLocaleString()} USD</span>
                    </div>
                    <div className="stat-icon">💰</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
                  {/* Lead Sources breakdown graph */}
                  <div className="glass-card">
                    <h3 style={{ marginBottom: '16px' }}>Mijoz kelish manbalari (Lead Sources)</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {Object.entries(crmStats.lead_sources).map(([source, val]: [string, any]) => {
                        const total = Object.values(crmStats.lead_sources).reduce((a: any, b: any) => a + b, 0) as number;
                        const pct = Math.round((val / total) * 100) || 0;
                        return (
                          <div key={source}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                              <span style={{ textTransform: 'capitalize' }}>{source}</span>
                              <span>{val} ({pct}%)</span>
                            </div>
                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${pct}%`, background: 'var(--primary-glow)' }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Churn Risk Client list */}
                  <div className="glass-card">
                    <h3 style={{ marginBottom: '12px' }}>⚠️ Churn Riskli Mijozlar</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '350px', overflowY: 'auto' }}>
                      {crmStats.at_risk_clients?.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)', padding: '20px 0', textAlign: 'center' }}>
                          Risk guruhidagi mijozlar yo'q
                        </div>
                      ) : (
                        crmStats.at_risk_clients?.map((cl: any) => (
                          <div 
                            key={cl.id} 
                            style={{ 
                              background: 'rgba(239, 68, 68, 0.05)', 
                              border: '1px solid rgba(239, 68, 68, 0.2)', 
                              padding: '12px', 
                              borderRadius: 'var(--radius-md)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{cl.fullName}</div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{cl.phone}</div>
                            </div>
                            <button 
                              type="button" 
                              className="btn-secondary" 
                              style={{ padding: '4px 8px', fontSize: '11px', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                              onClick={() => handleSelectClient(cl.id)}
                            >
                              Tekshirish
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {crmSubTab === 'leaderboard' && (
              <div className="animate-fade-in glass-card">
                <h3 style={{ marginBottom: '16px' }}>🏆 Zal a'zolari Reytingi (Gamifikatsiya)</h3>
                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>O'rin</th>
                        <th>Ism Sharif</th>
                        <th>Ball (Points)</th>
                        <th>Daraja (Level)</th>
                        <th>Yutuqlar</th>
                        <th>Kunlik streak</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            Reyting jadvali bo'sh
                          </td>
                        </tr>
                      ) : (
                        leaderboard.map((u) => (
                          <tr key={u.id}>
                            <td style={{ fontSize: '18px', fontWeight: 'bold' }}>{u.medal} {u.rank}</td>
                            <td style={{ fontWeight: 'bold' }}>{u.client_name}</td>
                            <td style={{ color: 'var(--accent-neon)' }}>{u.points} ball</td>
                            <td>Daraja {u.level}</td>
                            <td>
                              <span className="badge badge-info">{u.achievements} ta yutuq</span>
                            </td>
                            <td>🔥 {u.streak_days} kun</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

        {/* 8. Group Management Tab */}
        {activeTab === 'groups' && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>{t('groups', language)}</h3>
              <button className="btn-primary" onClick={openCreateGroup}>
                ➕ {t('createGroup', language)}
              </button>
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('groupName', language)}</th>
                    <th>{t('trainer', language)}</th>
                    <th>{t('scheduleTime', language)}</th>
                    <th>{t('totalClientsShort', language)}</th>
                    <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {t('noGroupsYet', language)}
                      </td>
                    </tr>
                  ) : (
                    groups.map(grp => (
                      <tr key={grp.id}>
                        <td>
                          <span style={{ fontWeight: '600' }}>{grp.name}</span>
                        </td>
                        <td>{grp.trainer?.user?.fullName || t('unassigned', language)}</td>
                        <td>{grp.schedule}</td>
                        <td>
                          <span className="badge badge-info">{grp.clients?.length || 0}</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEditGroup(grp)}>
                              ✏️ {t('edit', language)}
                            </button>
                            <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteGroup(grp.id)}>
                              🗑️ {t('delete', language)}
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
        )}

        {/* Suppliers & Contracts Tab */}
        {activeTab === 'suppliers' && (
          <div className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Sub-tab navigation */}
            <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '16px' }}>
              <button
                type="button"
                className={`btn-secondary ${suppliersSubTab === 'list' ? 'btn-primary' : ''}`}
                onClick={() => setSuppliersSubTab('list')}
                style={{ padding: '8px 16px', fontSize: '14px' }}
              >
                🤝 {t('suppliers', language)}
              </button>
              <button
                type="button"
                className={`btn-secondary ${suppliersSubTab === 'contracts' ? 'btn-primary' : ''}`}
                onClick={() => setSuppliersSubTab('contracts')}
                style={{ padding: '8px 16px', fontSize: '14px' }}
              >
                📄 {t('contracts', language)}
              </button>
            </div>

            {/* Sub-tab 1: Suppliers List */}
            {suppliersSubTab === 'list' && (
              <div className="animate-fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3>🤝 {t('suppliers', language)}</h3>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="glow-input"
                      style={{ maxWidth: '250px' }}
                      placeholder={language === 'uz' ? "Ta'minotchi qidirish..." : "Search suppliers..."}
                      value={supplierSearch}
                      onChange={(e) => setSupplierSearch(e.target.value)}
                    />
                    <button className="btn-primary" onClick={openCreateSupplier}>
                      ➕ {t('createSupplier', language)}
                    </button>
                  </div>
                </div>

                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>{t('supplierName', language)}</th>
                        <th>{t('contactPerson', language)}</th>
                        <th>Email</th>
                        <th>{t('phone', language)}</th>
                        <th>{t('address', language)}</th>
                        <th>{t('status', language)}</th>
                        <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            Ta'minotchilar topilmadi
                          </td>
                        </tr>
                      ) : (
                        suppliers
                          .filter(s =>
                            s.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
                            (s.contactPerson && s.contactPerson.toLowerCase().includes(supplierSearch.toLowerCase())) ||
                            (s.phone && s.phone.includes(supplierSearch))
                          )
                          .map(s => (
                            <tr key={s.id}>
                              <td style={{ fontWeight: '600' }}>{s.name}</td>
                              <td>{s.contactPerson || '—'}</td>
                              <td>{s.email || '—'}</td>
                              <td>{s.phone || '—'}</td>
                              <td>{s.address || '—'}</td>
                              <td>
                                <span
                                  onClick={() => handleToggleSupplierActive(s)}
                                  style={{ cursor: 'pointer' }}
                                  className={`badge ${s.isActive ? 'badge-success' : 'badge-danger'}`}
                                >
                                  {s.isActive ? t('active', language) : t('inactive', language)}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                  <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEditSupplier(s)}>
                                    ✏️ {t('edit', language)}
                                  </button>
                                  <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteSupplier(s.id)}>
                                    🗑️ {t('delete', language)}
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
            )}

            {/* Sub-tab 2: Contracts List */}
            {suppliersSubTab === 'contracts' && (
              <div className="animate-fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3>📄 {t('contracts', language)}</h3>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="glow-input"
                      style={{ maxWidth: '250px' }}
                      placeholder={language === 'uz' ? "Shartnoma qidirish..." : "Search contracts..."}
                      value={contractSearch}
                      onChange={(e) => setContractSearch(e.target.value)}
                    />
                    <button className="btn-primary" onClick={openCreateContract} disabled={suppliers.length === 0}>
                      ➕ {t('createContract', language)}
                    </button>
                  </div>
                </div>

                <div className="table-wrapper">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>{t('contractNumber', language)}</th>
                        <th>Shartnoma Nomi</th>
                        <th>{t('suppliers', language)}</th>
                        <th>Muddati</th>
                        <th>Summasi</th>
                        <th>{t('status', language)}</th>
                        <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contracts.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            Shartnomalar topilmadi
                          </td>
                        </tr>
                      ) : (
                        contracts
                          .filter(c =>
                            c.title.toLowerCase().includes(contractSearch.toLowerCase()) ||
                            c.contractNumber.toLowerCase().includes(contractSearch.toLowerCase())
                          )
                          .map(c => (
                            <tr key={c.id}>
                              <td style={{ fontWeight: '600', fontFamily: 'monospace' }}>{c.contractNumber}</td>
                              <td>{c.title}</td>
                              <td>{c.supplier?.name || '—'}</td>
                              <td style={{ fontSize: '13px' }}>
                                {new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}
                              </td>
                              <td style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>
                                {c.amount ? c.amount.toLocaleString() : 0} UZS
                              </td>
                              <td>
                                <span className={`badge ${
                                  c.status === 'active' ? 'badge-success' : c.status === 'completed' ? 'badge-info' : 'badge-danger'
                                }`}>
                                  {c.status}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                  <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDownloadContractPdf(c.id, c.contractNumber)}>
                                    📥 {t('downloadContract', language)}
                                  </button>
                                  <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEditContract(c)}>
                                    ✏️ {t('edit', language)}
                                  </button>
                                  <button className="btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDeleteContract(c.id)}>
                                    🗑️ {t('delete', language)}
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
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="glass-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '24px' }}>⚙️ {t('settings', language)}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('theme', language)}
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    className={`btn-secondary ${theme === 'light' ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setTheme('light');
                      localStorage.setItem('gym_theme', 'light');
                    }}
                    style={{ flexGrow: 1 }}
                  >
                    ☀️ {t('lightTheme', language)}
                  </button>
                  <button
                    className={`btn-secondary ${theme === 'dark' ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setTheme('dark');
                      localStorage.setItem('gym_theme', 'dark');
                    }}
                    style={{ flexGrow: 1 }}
                  >
                    🌙 {t('darkTheme', language)}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('font', language)}
                </label>
                <select
                  className="glow-input"
                  value={font}
                  onChange={(e) => {
                    setFont(e.target.value);
                    localStorage.setItem('gym_font', e.target.value);
                  }}
                >
                  <option value="font-jakarta">Plus Jakarta Sans</option>
                  <option value="font-outfit">Outfit</option>
                  <option value="font-inter">Inter</option>
                  <option value="font-playfair">Playfair Display</option>
                  <option value="font-fira">Fira Code</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('language', language)}
                </label>
                <select
                  className="glow-input"
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value as any);
                    localStorage.setItem('gym_lang', e.target.value);
                  }}
                >
                  <option value="uz">🇺🇿 O'zbek</option>
                  <option value="en">🇬🇧 English</option>
                  <option value="ru">🇷🇺 Русский</option>
                  <option value="tr">🇹🇷 Türkçe</option>
                  <option value="ar">🇸🇦 العربية</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* A. User Creation/Edit Modal */}
      {userModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{editingUser ? (uRole === 'client' ? t('editUser', language) : t('editStaff', language)) : (uRole === 'client' ? t('createUser', language) : t('createStaff', language))}</h3>
              <button className="modal-close" onClick={() => setUserModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('fullName', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('email', language)}</label>
                  <input
                    type="email"
                    className="glow-input"
                    value={uEmail}
                    onChange={(e) => setUEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('phone', language)}</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={uPhone}
                    onChange={(e) => setUPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              {!editingUser && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('password', language)}</label>
                  <input
                    type="password"
                    className="glow-input"
                    value={uPass}
                    onChange={(e) => setUPass(e.target.value)}
                    required
                  />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('role', language)}</label>
                  <select className="glow-input" value={uRole} onChange={(e) => setURole(e.target.value)}>
                    <option value="trainer">{t('roleTrainer', language)}</option>
                    <option value="admin">{t('roleAdmin', language)}</option>
                    <option value="client">{t('roleClient', language)}</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('gender', language)}</label>
                  <select className="glow-input" value={uGender} onChange={(e) => setUGender(e.target.value)}>
                    <option value="male">{t('male', language)}</option>
                    <option value="female">{t('female', language)}</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('dob', language)}</label>
                <input
                  type="date"
                  className="glow-input"
                  value={uBirth}
                  onChange={(e) => setUBirth(e.target.value)}
                />
              </div>

              {uRole === 'trainer' && (
                <div className="animate-fade-in" style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h4 style={{ fontSize: '14px', color: 'var(--accent-neon)', textTransform: 'uppercase' }}>Murabbiy Parametrlari</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('specialization', language)}</label>
                      <input
                        type="text"
                        className="glow-input"
                        value={tSpecialization}
                        onChange={(e) => setTSpecialization(e.target.value)}
                        placeholder="Yoga, Bodibilding..."
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('experience', language)} (yil)</label>
                      <input
                        type="number"
                        className="glow-input"
                        value={tExperienceYears}
                        onChange={(e) => setTExperienceYears(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('pricePerHour', language)} (UZS)</label>
                      <input
                        type="number"
                        className="glow-input"
                        value={tPricePerHour}
                        onChange={(e) => setTPricePerHour(e.target.value)}
                      />
                    </div>
                    {editingUser && (
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('status', language)}</label>
                        <select className="glow-input" value={tIsAvailable ? 'true' : 'false'} onChange={(e) => setTIsAvailable(e.target.value === 'true')}>
                          <option value="true">{t('active', language)}</option>
                          <option value="false">{t('inactive', language)}</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Ta'lim / Kvalifikatsiya</label>
                    <input
                      type="text"
                      className="glow-input"
                      value={tEducation}
                      onChange={(e) => setTEducation(e.target.value)}
                      placeholder="Jismoniy tarbiya instituti..."
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Sertifikatlar</label>
                    <input
                      type="text"
                      className="glow-input"
                      value={tCertifications}
                      onChange={(e) => setTCertifications(e.target.value)}
                      placeholder="IFBB Pro, Les Mills..."
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>{t('save', language)}</button>
            </form>
          </div>
        </div>
      )}

      {/* B. Membership Creation/Edit Modal */}
      {mModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{editingMembership ? t('editMembership', language) : t('createMembership', language)}</h3>
              <button className="modal-close" onClick={() => setMModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveMembership} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('fullName', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  placeholder="Premium (3 oy)"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('description', language)}</label>
                <textarea
                  className="glow-input"
                  value={mDesc}
                  onChange={(e) => setMDesc(e.target.value)}
                  placeholder="Zal va murabbiy shaxsiy darslari bilan birga..."
                  style={{ height: '80px', resize: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('durationDays', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={mDuration}
                    onChange={(e) => setMDuration(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('price', language)} (UZS)</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={mPrice}
                    onChange={(e) => setMPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('features', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={mFeatures}
                  onChange={(e) => setMFeatures(e.target.value)}
                  placeholder="Zalga kirish, Dush, Haftada 3 ta shaxsiy dars"
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* C. Lead Creation/Edit Modal */}
      {leadModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{editingLead ? t('editLead', language) : t('newLead', language)}</h3>
              <button type="button" className="modal-close" onClick={() => setLeadModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveLead} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('fullName', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={lName}
                  onChange={(e) => setLName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('phone', language)}</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={lPhone}
                    onChange={(e) => setLPhone(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('email', language)}</label>
                  <input
                    type="email"
                    className="glow-input"
                    value={lEmail}
                    onChange={(e) => setLEmail(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('source', language)}</label>
                  <select className="glow-input" value={lSource} onChange={(e) => setLSource(e.target.value)}>
                    <option value="Instagram">Instagram</option>
                    <option value="Telegram">Telegram</option>
                    <option value="Web sayt">Web sayt</option>
                    <option value="Tashrif (Walk-in)">Tashrif (Walk-in)</option>
                    <option value="Tavsiya">Tavsiya</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('status', language)}</label>
                  <select className="glow-input" value={lStatus} onChange={(e) => setLStatus(e.target.value)}>
                    <option value="new">Yangi (new)</option>
                    <option value="contacted">Aloqa o'rnatildi (contacted)</option>
                    <option value="trial_scheduled">Sinov darsi belgilandi</option>
                    <option value="trial_done">Sinov darsi o'tildi</option>
                    <option value="converted">Xarid qildi (converted)</option>
                    <option value="lost">Yo'qotildi (lost)</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('assignedTrainer', language)}</label>
                <select className="glow-input" value={lAssigned} onChange={(e) => setLAssigned(e.target.value)}>
                  <option value="">-- {t('unassigned', language)} --</option>
                  {trainers.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.user?.fullName} ({tr.specialization || 'General'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('notes', language)}</label>
                <textarea
                  className="glow-input"
                  value={lNotes}
                  onChange={(e) => setLNotes(e.target.value)}
                  style={{ height: '80px', resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* D. Group Creation/Edit Modal */}
      {groupModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{editingGroup ? t('editGroup', language) : t('createGroup', language)}</h3>
              <button type="button" className="modal-close" onClick={() => setGroupModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveGroup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('groupName', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={gName}
                  onChange={(e) => setGName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('scheduleTime', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  placeholder="Dush, Chor, Jum 18:00 - 20:00"
                  value={gSchedule}
                  onChange={(e) => setGSchedule(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('trainer', language)}</label>
                <select className="glow-input" value={gTrainerId} onChange={(e) => setGTrainerId(e.target.value)} required>
                  <option value="">-- {t('unassigned', language)} --</option>
                  {trainers.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.user?.fullName} ({tr.specialization || 'General'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('selectClients', language)}</label>
                <div style={{ maxHeight: '180px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                  {users.filter(u => u.role === 'client' && u.client).map((u) => {
                    const cId = u.client.id;
                    const isChecked = gClientIds.includes(cId);
                    return (
                      <label key={cId} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', cursor: 'pointer', fontSize: '13px' }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setGClientIds([...gClientIds, cId]);
                            } else {
                              setGClientIds(gClientIds.filter(id => id !== cId));
                            }
                          }}
                        />
                        <span>{u.fullName} ({u.phone})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* E. Expense Creation Modal */}
      {expenseModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>{t('addExpense', language)}</h3>
              <button type="button" className="modal-close" onClick={() => setExpenseModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveExpense} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('amount', language)} (UZS)</label>
                <input
                  type="number"
                  className="glow-input"
                  value={exAmount}
                  onChange={(e) => setExAmount(e.target.value)}
                  placeholder="5000000"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('category', language)}</label>
                <select className="glow-input" value={exCategory} onChange={(e) => setExCategory(e.target.value)} required>
                  <option value="Rent">Rent (Ijara)</option>
                  <option value="Salary">Salary (Oylik)</option>
                  <option value="Equipment">Equipment (Jihozlar)</option>
                  <option value="Utility">Utility (Kommunal)</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Other">Other (Boshqa)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('description', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={exDescription}
                  onChange={(e) => setExDescription(e.target.value)}
                  placeholder="Zal uchun yangi yugurish yo'lakchasi"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('expenseDate', language)}</label>
                <input
                  type="date"
                  className="glow-input"
                  value={exDate}
                  onChange={(e) => setExDate(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* F. Supplier Creation/Edit Modal */}
      {supplierModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>{editingSupplier ? t('editSupplier', language) : t('createSupplier', language)}</h3>
              <button type="button" className="modal-close" onClick={() => setSupplierModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveSupplier} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('supplierName', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="Sport Equipment Co."
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('contactPerson', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={supPerson}
                  onChange={(e) => setSupPerson(e.target.value)}
                  placeholder="Ali Valiyev"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Email</label>
                  <input
                    type="email"
                    className="glow-input"
                    value={supEmail}
                    onChange={(e) => setSupEmail(e.target.value)}
                    placeholder="info@supplier.com"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('phone', language)}</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={supPhone}
                    onChange={(e) => setSupPhone(e.target.value)}
                    placeholder="+998901234567"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('address', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={supAddress}
                  onChange={(e) => setSupAddress(e.target.value)}
                  placeholder="Toshkent sh., Chilonzor tumani"
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* G. Contract Creation/Edit Modal */}
      {contractModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{editingContract ? t('editContract', language) : t('createContract', language)}</h3>
              <button type="button" className="modal-close" onClick={() => setContractModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveContract} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('suppliers', language)}</label>
                <select 
                  className="glow-input" 
                  value={conSupplierId} 
                  onChange={(e) => setConSupplierId(e.target.value)}
                  disabled={!!editingContract}
                  required
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Shartnoma Nomi</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={conTitle}
                    onChange={(e) => setConTitle(e.target.value)}
                    placeholder="Trenajyorlar xaridi shartnomasi"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('contractNumber', language)}</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={conNumber}
                    onChange={(e) => setConNumber(e.target.value)}
                    placeholder="SH-2026-10"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Summasi (UZS)</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={conAmount}
                    onChange={(e) => setConAmount(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('status', language)}</label>
                  <select className="glow-input" value={conStatus} onChange={(e) => setConStatus(e.target.value)}>
                    <option value="active">Active (Faol)</option>
                    <option value="completed">Completed (Bajarilgan)</option>
                    <option value="terminated">Terminated (Bekor qilingan)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Boshlanish sanasi</label>
                  <input
                    type="date"
                    className="glow-input"
                    value={conStart}
                    onChange={(e) => setConStart(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Tugash sanasi</label>
                  <input
                    type="date"
                    className="glow-input"
                    value={conEnd}
                    onChange={(e) => setConEnd(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Shartnoma Tafsilotlari</label>
                <textarea
                  className="glow-input"
                  value={conDetails}
                  onChange={(e) => setConDetails(e.target.value)}
                  placeholder="Shartnoma shartlari va yetkazib berish muddati..."
                  style={{ height: '100px', resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
