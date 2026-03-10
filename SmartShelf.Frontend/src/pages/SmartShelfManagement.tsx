import { useState, useEffect, useMemo } from 'react';
import { 
    Container, Card, CardContent, Typography, TextField, 
    MenuItem, Button, Table, TableBody, TableCell, TableContainer, 
    TableHead, TableRow, Paper, TablePagination, LinearProgress, Box, Chip,
    Dialog, DialogTitle, DialogContent, DialogActions, FormControlLabel, Switch,
    InputAdornment, IconButton, Tooltip, Divider, Snackbar, Alert
} from '@mui/material';
import { 
    Inventory2 as InventoryIcon, 
    CheckCircle as ActiveIcon, 
    PieChart as ChartIcon, 
    Search as SearchIcon, 
    Add as AddIcon, 
    Edit as EditIcon, 
    Delete as DeleteIcon,
    WarningAmber as WarningIcon
} from '@mui/icons-material';
import { fetchShelves, createShelf, updateShelf, deleteShelf, type WarehouseShelf } from '../services/api';

const COMPANY_ID = "Sirket-1"; 

// --- BEST PRACTICE: MERKEZİ SÖZLÜK (CONFIG) ---
// Artık yeni bir depo tipi gelirse SADECE buraya ekleyeceğiz.
// Filtre, Tablo ve Ekleme ekranı otomatik olarak güncellenecek!
const ZONE_TYPES = [
    { code: 'COLD STORAGE', label: 'Soğuk Hava Deposu' },
    { code: 'DRY STORAGE', label: 'Kuru Depo' },
    { code: 'SHELF', label: 'Standart Raf' },
    { code: 'DISPLAY', label: 'Teşhir Alanı' }
];

export default function SmartShelfManagement() {
    const [shelves, setShelves] = useState<WarehouseShelf[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(0); 
    const [pageSize, setPageSize] = useState(25); 
    const [searchTerm, setSearchTerm] = useState('');
    const [zoneType, setZoneType] = useState('');

    const [openModal, setOpenModal] = useState(false);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedShelf, setSelectedShelf] = useState<WarehouseShelf | null>(null);

    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    const initialForm = {
        id: '', companyId: COMPANY_ID, shelfCode: '', shelfName: '', 
        zoneType: 'SHELF', capacity: 100, currentOccupancy: 0, isActive: true, createdBy: 'Yunus Emre'
    };
    const [formData, setFormData] = useState<any>(initialForm);

    const stats = useMemo(() => {
    const total = totalCount;
    const active = shelves.filter(s => s.isActive).length;
    const avg = shelves.length > 0 
        ? shelves.reduce((acc, curr) => {
            const cap = Number(curr.capacity);
            const occ = Number(curr.currentOccupancy);
            return acc + (cap > 0 ? (occ / cap) * 100 : 0);
          }, 0) / shelves.length 
        : 0;
    return { total, active, avg: avg.toFixed(1) };
}, [shelves, totalCount]);

    const isFormValid = formData.shelfCode.trim() !== '' && 
                        formData.shelfName.trim() !== '' && 
                        formData.capacity > 0;

    useEffect(() => {
        loadData();
    }, [page, pageSize, zoneType]); 

    const loadData = async () => {
        try {
            const result = await fetchShelves(COMPANY_ID, page + 1, pageSize, searchTerm, zoneType);
            if (result.success) {
                setShelves(result.data);
                setTotalCount(result.totalCount);
            }
        } catch (error) {
            showToast("Veriler yüklenirken sunucu hatası oluştu.", "error");
        }
    };

    const showToast = (message: string, severity: 'success' | 'error') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => setToast({ ...toast, open: false });

    const handleOpenAdd = () => {
        setIsEdit(false);
        setFormData(initialForm);
        setOpenModal(true);
    };

    const handleOpenEdit = (shelf: WarehouseShelf) => {
        setIsEdit(true);
        setFormData({ ...initialForm, ...shelf });
        setOpenModal(true);
    };

    const handleOpenDelete = (shelf: WarehouseShelf) => {
        setSelectedShelf(shelf);
        setOpenDeleteModal(true);
    };

    const handleClose = () => {
        setOpenModal(false);
        setOpenDeleteModal(false);
        setSelectedShelf(null);
    };

    // Sözlükten veriyi çeken o akıllı fonksiyonumuz:
    const getZoneLabel = (code: string) => {
        const zone = ZONE_TYPES.find(z => z.code === code);
        return zone ? zone.label : code;
    };

    const handleSave = async () => {
        if (!isFormValid) return; 

        try {
            if (isEdit) {
                await updateShelf(formData);
                showToast("Raf başarıyla güncellendi.", "success");
            } else {
                await createShelf(formData);
                showToast("Yeni raf başarıyla eklendi.", "success");
            }
            handleClose();
            loadData(); 
        } catch (error) {
            showToast("İşlem sırasında bir hata oluştu!", "error");
        }
    };

    const handleDelete = async () => {
        if (!selectedShelf) return;
        try {
            await deleteShelf(selectedShelf.id, COMPANY_ID);
            showToast("Raf başarıyla sistemden kaldırıldı.", "success");
            handleClose();
            loadData(); 
        } catch (error) {
            showToast("Silme işlemi başarısız oldu!", "error");
        }
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 5, mb: 5, fontFamily: 'Roboto, sans-serif' }}>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', width: '100%', mb: 6 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    <InventoryIcon sx={{ fontSize: 48, color: 'primary.main', mr: 2 }} />
                    <Typography variant="h3" fontWeight="bold" color="text.primary" sx={{ letterSpacing: '-1px' }}>
                        Akıllı Depo Raf Yönetimi
                    </Typography>
                </Box>
                <Tooltip title="Multi-Tenant Güvenlik Kilidi Aktif">
                    <Chip 
                        icon={<ActiveIcon fontSize="small" />} label={`Aktif Şirket: ${COMPANY_ID}`} 
                        color="primary" variant="outlined" sx={{ fontWeight: 'bold', borderRadius: '16px', px: 2, boxShadow: '0 4px 10px rgba(25,118,210,0.1)' }} 
                    />
                </Tooltip>
            </Box>

            <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3, mb: 4, width: '100%' }}>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #1976d2' }}>
                        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography color="textSecondary" variant="subtitle2" fontWeight="bold" textTransform="uppercase" gutterBottom>Toplam Raf</Typography>
                                <Typography variant="h4" fontWeight="bold">{stats.total}</Typography>
                            </Box>
                            <InventoryIcon sx={{ fontSize: 48, color: 'action.disabledOpacity', opacity: 0.3 }} />
                        </CardContent>
                    </Card>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #2e7d32' }}>
                        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography color="textSecondary" variant="subtitle2" fontWeight="bold" textTransform="uppercase" gutterBottom>Aktif Raf</Typography>
                                <Typography variant="h4" fontWeight="bold">{stats.active}</Typography>
                            </Box>
                            <ActiveIcon sx={{ fontSize: 48, color: 'success.main', opacity: 0.3 }} />
                        </CardContent>
                    </Card>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #ed6c02' }}>
                        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography color="textSecondary" variant="subtitle2" fontWeight="bold" textTransform="uppercase" gutterBottom>Ortalama Doluluk</Typography>
                                <Typography variant="h4" fontWeight="bold">%{stats.avg}</Typography>
                            </Box>
                            <ChartIcon sx={{ fontSize: 48, color: 'warning.main', opacity: 0.3 }} />
                        </CardContent>
                    </Card>
                </Box>

                <Paper sx={{ p: 2, mb: 4, borderRadius: 3, width: '100%', boxShadow: '0 2px 10px rgba(0,0,0,0.03)', display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                    <TextField 
                        placeholder="Raf Kodu veya Adı ile arayın..." variant="outlined" size="small" value={searchTerm} 
                        onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadData()}
                        sx={{ flexGrow: 1, minWidth: 250 }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
                    />
                    <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />
                    <TextField 
                        select label="Bölge Tipi" variant="outlined" size="small" 
                        value={zoneType} onChange={(e) => setZoneType(e.target.value)} sx={{ minWidth: 200 }}
                    >
                        <MenuItem value="">Tümü</MenuItem>
                        {/* FİLTRE DROPDOWN: Sözlükten besleniyor */}
                        {ZONE_TYPES.map((zone) => (
                            <MenuItem key={zone.code} value={zone.code}>
                                {zone.label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <Button variant="contained" onClick={loadData} sx={{ px: 3 }}>Ara</Button>
                    <Button variant="contained" color="success" startIcon={<AddIcon />} sx={{ ml: { xs: 0, md: 'auto' } }} onClick={handleOpenAdd}>
                        Yeni Raf
                    </Button>
                </Paper>

                <TableContainer component={Paper} sx={{ borderRadius: 3, width: '100%', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                                <TableCell sx={{ fontWeight: 'bold' }}>Raf Kodu</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Raf Adı</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Bölge Tipi</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', width: '25%' }}>Doluluk</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }} align="center">Durum</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }} align="right">İşlemler</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {shelves.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                        <InventoryIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.2, mb: 1 }} />
                                        <Typography color="textSecondary" variant="h6">Görüntülenecek raf bulunamadı.</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : shelves.map((shelf) => {
                                const occupancyPercent = Number(shelf.capacity) > 0 
                                ? (Number(shelf.currentOccupancy) / Number(shelf.capacity)) * 100 : 0;
                                return (
                                    <TableRow key={shelf.id} hover sx={{ transition: '0.2s', '&:hover': { backgroundColor: '#f1f5f9' } }}>
                                        <TableCell sx={{ fontWeight: 500 }}>{shelf.shelfCode}</TableCell>
                                        <TableCell>{shelf.shelfName}</TableCell>
                                        <TableCell>
                                            {/* TABLO GÖRÜNÜMÜ: Sözlükten besleniyor */}
                                            <Chip label={getZoneLabel(shelf.zoneType)} size="small" variant="outlined" sx={{ fontWeight: 500 }} />
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Box sx={{ width: '100%', mr: 2 }}>
                                                    <LinearProgress 
                                                        variant="determinate" value={occupancyPercent} 
                                                        sx={{ height: 8, borderRadius: 4 }}
                                                        color={occupancyPercent > 90 ? "error" : occupancyPercent > 70 ? "warning" : "primary"} 
                                                    />
                                                </Box>
                                                <Typography variant="body2" fontWeight="bold" color="textSecondary">{`${Math.round(occupancyPercent)}%`}</Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip label={shelf.isActive ? "Aktif" : "Pasif"} color={shelf.isActive ? "success" : "default"} size="small" sx={{ fontWeight: 'bold', width: 70 }} />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Düzenle">
                                                <IconButton size="small" color="primary" onClick={() => handleOpenEdit(shelf)}><EditIcon fontSize="small" /></IconButton>
                                            </Tooltip>
                                            <Tooltip title="Sil">
                                                <IconButton size="small" color="error" onClick={() => handleOpenDelete(shelf)}><DeleteIcon fontSize="small" /></IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                    <TablePagination
                        component="div" count={totalCount} page={page}
                        onPageChange={(_e, newPage) => setPage(newPage)}
                        rowsPerPage={pageSize}
                        onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value, 10)); setPage(0); }}
                        rowsPerPageOptions={[10, 25, 50]} labelRowsPerPage="Sayfa başına satır:"
                    />
                </TableContainer>
            </Box>

            <Dialog open={openModal} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.25rem' }}>
                    {isEdit ? 'Raf Bilgilerini Düzenle' : 'Yeni Raf Ekle'}
                </DialogTitle>
                <Divider />
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2 }}>
                        <TextField 
                            label="Şirket Kimliği" fullWidth disabled variant="filled" value={COMPANY_ID} 
                            InputProps={{ startAdornment: <InputAdornment position="start"><ActiveIcon fontSize="small" color="primary" /></InputAdornment> }}
                        />
                        <TextField 
                            label="Raf Kodu" fullWidth disabled={isEdit} 
                            value={formData.shelfCode} onChange={(e) => setFormData({...formData, shelfCode: e.target.value})} 
                            error={formData.shelfCode.trim() === ''} helperText={formData.shelfCode.trim() === '' ? 'Raf kodu zorunludur' : ''}
                        />
                        <TextField 
                            label="Raf Adı" fullWidth 
                            value={formData.shelfName} onChange={(e) => setFormData({...formData, shelfName: e.target.value})} 
                            error={formData.shelfName.trim() === ''} helperText={formData.shelfName.trim() === '' ? 'Raf adı zorunludur' : ''}
                        />
                        <TextField 
                            select label="Bölge Tipi" fullWidth 
                            value={formData.zoneType} onChange={(e) => setFormData({...formData, zoneType: e.target.value})}
                        >
                            {/* MODAL DROPDOWN: Sözlükten besleniyor */}
                            {ZONE_TYPES.map((zone) => (
                                <MenuItem key={zone.code} value={zone.code}>
                                    {zone.label}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField 
                            label="Toplam Kapasite" type="number" fullWidth 
                            value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: Number(e.target.value)})} 
                            error={formData.capacity <= 0} helperText={formData.capacity <= 0 ? 'Kapasite 0\'dan büyük olmalıdır' : ''}
                        />
                        {isEdit && (
                            <>
                                <TextField 
                                    label="Mevcut Doluluk" type="number" fullWidth 
                                    value={formData.currentOccupancy} onChange={(e) => setFormData({...formData, currentOccupancy: Number(e.target.value)})} 
                                />
                                <FormControlLabel 
                                    control={<Switch checked={formData.isActive} onChange={(e) => setFormData({...formData, isActive: e.target.checked})} color="success" />} 
                                    label="Raf Aktif mi?" 
                                />
                            </>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ pb: 2, pr: 3 }}>
                    <Button onClick={handleClose} color="inherit">İptal</Button>
                    <Button onClick={handleSave} variant="contained" color="primary" disabled={!isFormValid}>
                        {isEdit ? 'Güncelle' : 'Kaydet'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openDeleteModal} onClose={handleClose} PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', color: 'error.main', fontWeight: 'bold' }}>
                    <WarningIcon sx={{ mr: 1 }} /> Silme Onayı
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        <b>{selectedShelf?.shelfCode}</b> kodlu rafı silmek istediğinize emin misiniz?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ pb: 2, pr: 3 }}>
                    <Button onClick={handleClose} color="inherit">İptal</Button>
                    <Button onClick={handleDelete} variant="contained" color="error">Sil</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={toast.open} autoHideDuration={4000} onClose={handleCloseToast} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
                <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%', borderRadius: 2, fontWeight: 'bold' }}>
                    {toast.message}
                </Alert>
            </Snackbar>

        </Container>
    );
}