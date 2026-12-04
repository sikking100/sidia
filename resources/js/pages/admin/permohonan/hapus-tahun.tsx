import CustomModal from "@/components/custom-modal";
import PageHeader from "@/components/page-header";
import useCustomModal from "@/hooks/use-modal";
import Admin from "@/layouts/admin";
import { FlashProps } from "@/types";
import { PageProps } from "@inertiajs/core";
import { Head, useForm } from "@inertiajs/react";
import React from "react";
import { Alert, Button, FormControl } from "react-bootstrap";
import { GiCancel } from "react-icons/gi";
import { HiExclamation, HiTrash } from "react-icons/hi";

interface YearOption {
    year: number;
    total: number;
}

interface Props extends PageProps {
    years: YearOption[];
    flash: FlashProps;
}

export default function HapusPemohonTahun({ years, flash }: Props) {
    const [selectedYear, setSelectedYear] = React.useState<string>("");
    const modalPeringatan = useCustomModal();
    const modalNotif = useCustomModal();

    const { delete: destroy, setData, processing, errors } = useForm({
        tahun: "",
    });

    React.useEffect(() => {
        if (flash?.message) {
            modalNotif.open();
        }
    }, [flash?.message]);

    const selectedOption = years.find((item) => String(item.year) === selectedYear);

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setSelectedYear(value);
        setData("tahun", value);
    };

    const handleOpenWarning = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedYear) return;
        modalPeringatan.open();
    };

    const handleConfirmDelete = () => {
        if (!selectedYear) return;
        destroy(route("application.delete-year.destroy"), {
            preserveScroll: true,
            onSuccess: () => {
                modalPeringatan.close();
                setSelectedYear("");
                setData("tahun", "");
            },
            onError: () => {
                modalPeringatan.close();
            },
        });
    };

    return (
        <Admin>
            <Head title="Hapus Data Pemohon" />

            {/* Modal Peringatan Sebelum Eksekusi Penghapusan */}
            <CustomModal
                show={modalPeringatan.isOpen}
                onHide={processing ? () => {} : modalPeringatan.close}
                backdrop={processing ? "static" : true}
                title="Peringatan Penghapusan Data"
                footer={
                    <div className="d-flex justify-content-end gap-2">
                        <Button
                            className="btn btn-sm btn-outline-secondary mr-2"
                            onClick={modalPeringatan.close}
                            disabled={processing}
                        >
                            <GiCancel className="mr-1" /> Batal
                        </Button>
                        <Button
                            className="btn btn-sm btn-danger"
                            onClick={handleConfirmDelete}
                            disabled={processing}
                        >
                            <HiTrash className="mr-1" />{" "}
                            {processing ? "Menghapus..." : "Ya, Hapus Permanen"}
                        </Button>
                    </div>
                }
            >
                <div className="text-center mb-3">
                    <HiExclamation className="text-danger" style={{ fontSize: 48 }} />
                </div>
                <Alert variant="danger" className="mb-3">
                    <strong>Perhatian!</strong> Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
                </Alert>
                <p className="mb-2">
                    Anda akan menghapus seluruh data pemohon pada tahun{" "}
                    <strong>{selectedOption?.year ?? selectedYear}</strong>
                    {selectedOption ? (
                        <>
                            {" "}sebanyak <strong>{selectedOption.total} data</strong>
                        </>
                    ) : null}
                    .
                </p>
                <p className="text-muted small mb-0">
                    Semua data permohonan beserta foto, berkas persyaratan, berkas pendukung, dan komentar terkait pada tahun tersebut akan ikut terhapus secara permanen.
                </p>
            </CustomModal>

            {/* Modal Notifikasi Hasil */}
            <CustomModal
                show={modalNotif.isOpen}
                onHide={modalNotif.close}
                title="Pemberitahuan"
                size="sm"
                footer={
                    <div>
                        <Button className="btn btn-sm btn-outline-primary" onClick={modalNotif.close}>
                            <GiCancel className="mr-1" /> Tutup
                        </Button>
                    </div>
                }
            >
                <p className="mb-0">{flash?.message}</p>
            </CustomModal>

            <div className="container-fluid">
                <PageHeader
                    HeaderText="Hapus Data Pemohon"
                    Breadcrumb={[
                        { name: "Permohonan", navigate: "application.index" },
                        { name: "Hapus Data Pemohon" },
                    ]}
                />

                <div className="row clearfix">
                    <div className="col-lg-8 col-md-10 col-sm-12">
                        <div className="card">
                            <div className="header">
                                <h2>
                                    Penghapusan Data Pemohon Berdasarkan Tahun
                                    <small>
                                        Pilih tahun pengajuan untuk menghapus seluruh data pemohon dan berkas terkait pada tahun tersebut.
                                    </small>
                                </h2>
                            </div>
                            <div className="body">
                                <Alert variant="warning" className="d-flex align-items-start">
                                    <HiExclamation className="mr-2 mt-1 flex-shrink-0" size={20} />
                                    <div>
                                        <strong>Peringatan Penting:</strong> Penghapusan data berdasarkan tahun akan menghapus seluruh data pemohon, foto, berkas persyaratan, berkas pendukung, dan komentar pada tahun yang dipilih secara permanen. Pastikan Anda telah melakukan pencadangan data jika diperlukan.
                                    </div>
                                </Alert>

                                {years.length === 0 ? (
                                    <div className="alert alert-info mb-0">
                                        Saat ini belum ada data pemohon yang tersedia untuk dihapus.
                                    </div>
                                ) : (
                                    <form onSubmit={handleOpenWarning}>
                                        <div className="form-group">
                                            <label htmlFor="tahun-pemohon" className="font-weight-bold">
                                                Pilih Tahun Data Pemohon
                                            </label>
                                            <FormControl
                                                id="tahun-pemohon"
                                                as="select"
                                                value={selectedYear}
                                                onChange={handleYearChange}
                                                disabled={processing}
                                            >
                                                <option value="">-- Pilih Tahun --</option>
                                                {years.map((item) => (
                                                    <option key={item.year} value={String(item.year)}>
                                                        Tahun {item.year} ({item.total} data pemohon)
                                                    </option>
                                                ))}
                                            </FormControl>
                                            {errors.tahun && (
                                                <small className="text-danger d-block mt-1">
                                                    {errors.tahun}
                                                </small>
                                            )}
                                        </div>

                                        {selectedOption && (
                                            <div className="alert alert-light border mb-3">
                                                Data yang akan dihapus: <strong>{selectedOption.total} pemohon</strong> pada tahun{" "}
                                                <strong>{selectedOption.year}</strong>.
                                            </div>
                                        )}

                                        <Button
                                            type="submit"
                                            variant="danger"
                                            disabled={!selectedYear || processing}
                                        >
                                            <HiTrash className="mr-2" />
                                            Hapus Data Pemohon
                                        </Button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Admin>
    );
}
