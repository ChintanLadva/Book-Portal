import React, { useState, useRef, useCallback, forwardRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import HTMLFlipBook from "react-pageflip";
import { ChevronLeft, ChevronRight, Loader2, X, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const GUEST_PAGE_LIMIT = 21;
const FREE_USER_PAGE_LIMIT = 21;

// Each page of the book must be wrapped in forwardRef for react-pageflip
const BookPage = forwardRef(({ pageNumber, width, height }, ref) => {
    return (
        <div
            ref={ref}
            className="bg-[#fdf8f0] shadow-inner flex items-start justify-center overflow-hidden"
            style={{ width, height }}
        >
            <Page
                pageNumber={pageNumber}
                width={width}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                className="!bg-transparent"
                loading={
                    <div className="flex items-center justify-center w-full h-full">
                        <Loader2 className="w-6 h-6 text-golden animate-spin" />
                    </div>
                }
            />
        </div>
    );
});

BookPage.displayName = "BookPage";

const BookReader = ({ pdfUrl, onClose, initialPage = 0, onPageChange, user }) => {
    const navigate = useNavigate();
    const [numPages, setNumPages] = useState(null);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const flipBookRef = useRef(null);
    const containerRef = useRef(null);
    const [dimensions, setDimensions] = useState({ width: 400, height: 566 });
    const [pageRatio, setPageRatio] = useState(1.414);
    const swalShownRef = useRef(false); // prevent duplicate popups

    const isGuest = !user;
    const isPremium = user?.isPremium === true;
    const isLimitedUser = !isGuest && !isPremium; // logged in but NOT premium
    const visiblePages = isGuest && numPages
        ? Math.min(GUEST_PAGE_LIMIT, numPages)
        : isLimitedUser && numPages
            ? Math.min(FREE_USER_PAGE_LIMIT, numPages)
            : numPages;

    const updateDimensions = useCallback(() => {
        if (containerRef.current) {
            const containerWidth = containerRef.current.offsetWidth;
            const pageWidth = Math.min(Math.floor((containerWidth - 80) / 2), 500);
            const pageHeight = Math.floor(pageWidth * pageRatio);
            setDimensions({ width: pageWidth, height: pageHeight });
        }
    }, [pageRatio]);

    useEffect(() => {
        updateDimensions();
        window.addEventListener("resize", updateDimensions);
        return () => window.removeEventListener("resize", updateDimensions);
    }, [updateDimensions]);

    const onDocumentLoadSuccess = useCallback(
        async ({ numPages: total }) => {
            setNumPages(total);
            try {
                const pdf = await pdfjs.getDocument(pdfUrl).promise;
                const firstPage = await pdf.getPage(1);
                const viewport = firstPage.getViewport({ scale: 1 });
                const ratio = viewport.height / viewport.width;
                setPageRatio(ratio);
            } catch (e) {
                console.warn("Could not read PDF page dimensions:", e);
            }
            setLoading(false);
        },
        [pdfUrl]
    );

    const onDocumentLoadError = useCallback((err) => {
        setError("Failed to load PDF");
        setLoading(false);
        console.error("PDF load error:", err);
    }, []);

    const showGuestSwal = useCallback((totalPages, nav) => {
        if (swalShownRef.current) return;
        swalShownRef.current = true;

        Swal.fire({
            title: "🔒 Preview Limit Reached",
            html: `
                <p style="color:#6b7280; font-size:14px; margin-bottom:4px;">
                    You've read the first <strong style="color:#2A3B4C">${GUEST_PAGE_LIMIT} pages</strong> of the preview.
                </p>
                <p style="color:#6b7280; font-size:14px;">
                    Login to unlock all <strong style="color:#2A3B4C">${totalPages}</strong> pages for free!
                </p>
            `,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "🔑 Login to Read",
            cancelButtonText: "Register for Free",
            confirmButtonColor: "#d4a843",
            cancelButtonColor: "#6b7280",
            reverseButtons: false,
            allowOutsideClick: true,
        }).then((result) => {
            swalShownRef.current = false;
            if (result.isConfirmed) {
                nav("/login");
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                nav("/register");
            }
        });
    }, []);

    const showPremiumSwal = useCallback((totalPages, nav) => {
        if (swalShownRef.current) return;
        swalShownRef.current = true;

        Swal.fire({
            title: "👑 Premium Required",
            html: `
                <p style="color:#6b7280; font-size:14px; margin-bottom:4px;">
                    You've read the first <strong style="color:#2A3B4C">${FREE_USER_PAGE_LIMIT} pages</strong>.
                </p>
                <p style="color:#6b7280; font-size:14px;">
                    Get <strong style="color:#d4a843">Premium</strong> to unlock all <strong style="color:#2A3B4C">${totalPages}</strong> pages and enjoy unlimited reading!
                </p>
            `,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "👑 Get Premium Now",
            cancelButtonText: "Maybe Later",
            confirmButtonColor: "#d4a843",
            cancelButtonColor: "#6b7280",
            reverseButtons: false,
            allowOutsideClick: true,
        }).then((result) => {
            swalShownRef.current = false;
            if (result.isConfirmed) {
                nav("/premium");
            }
        });
    }, []);

    const handleFlip = useCallback(
        (e) => {
            const nextIdx = e.data;
            setCurrentPage(nextIdx);

            // Guest flipped past last allowed page → show Swal and flip back
            if (isGuest && visiblePages && nextIdx >= visiblePages) {
                showGuestSwal(numPages, navigate);
                setTimeout(() => {
                    flipBookRef.current?.pageFlip()?.flip(visiblePages - 2);
                }, 300);
            }

            // Non-premium logged-in user flipped past limit → show premium Swal
            if (isLimitedUser && visiblePages && nextIdx >= visiblePages) {
                showPremiumSwal(numPages, navigate);
                setTimeout(() => {
                    flipBookRef.current?.pageFlip()?.flip(visiblePages - 2);
                }, 300);
            }

            if (onPageChange) {
                onPageChange(nextIdx + 1, numPages);
            }
        },
        [onPageChange, numPages, visiblePages, isGuest, isLimitedUser, navigate, showGuestSwal, showPremiumSwal]
    );

    const goToPrevPage = () => flipBookRef.current?.pageFlip()?.flipPrev();

    const goToNextPage = () => {
        // Guest on last visible page spread → show Swal instead of flipping
        if (isGuest && visiblePages && currentPage >= visiblePages - 2) {
            showGuestSwal(numPages, navigate);
            return;
        }
        // Non-premium user on last visible page spread → show premium Swal
        if (isLimitedUser && visiblePages && currentPage >= visiblePages - 2) {
            showPremiumSwal(numPages, navigate);
            return;
        }
        flipBookRef.current?.pageFlip()?.flipNext();
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "ArrowLeft") goToPrevPage();
            if (e.key === "ArrowRight") goToNextPage();
            if (e.key === "Escape" && onClose) onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose, currentPage]);

    return (
        <div ref={containerRef} className="w-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[#2A3B4C] flex items-center gap-2">
                    <BookOpen size={20} className="text-golden-dark" />
                    Book Reader
                    {isGuest && (
                        <span className="text-[10px] font-bold bg-golden/10 text-golden-dark border border-golden/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Preview · First {GUEST_PAGE_LIMIT} Pages
                        </span>
                    )}
                    {isLimitedUser && (
                        <span className="text-[10px] font-bold bg-golden/10 text-golden-dark border border-golden/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Free · First {FREE_USER_PAGE_LIMIT} Pages
                        </span>
                    )}
                </h3>
                {onClose && (
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                )}
            </div>

            {/* PDF Document */}
            <Document
                file={pdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Loader2 className="w-8 h-8 text-golden animate-spin" />
                        <p className="text-sm text-gray-500 font-medium">Loading book...</p>
                    </div>
                }
            >
                {!loading && !error && numPages && dimensions.width > 0 && (
                    <>
                        {/* FlipBook — only real PDF pages, no lock page */}
                        <div className="relative flex justify-center w-full pb-8" style={{ perspective: "2000px" }}>
                            <HTMLFlipBook
                                ref={flipBookRef}
                                width={dimensions.width}
                                height={dimensions.height}
                                size="fixed"
                                minWidth={280}
                                maxWidth={500}
                                minHeight={380}
                                maxHeight={900}
                                showCover={true}
                                mobileScrollSupport={true}
                                onFlip={handleFlip}
                                className="book-flip"
                                startPage={Math.max(0, initialPage)}
                                drawShadow={true}
                                flippingTime={800}
                                usePortrait={false}
                                startZIndex={0}
                                autoSize={false}
                                maxShadowOpacity={0.5}
                                showPageCorners={true}
                                disableFlipByClick={false}
                            >
                                {Array.from({ length: visiblePages }, (_, i) => (
                                    <BookPage
                                        key={i}
                                        pageNumber={i + 1}
                                        width={dimensions.width}
                                        height={dimensions.height}
                                    />
                                ))}
                            </HTMLFlipBook>

                            {/* Transparent overlay on right half of last page — intercepts guest click */}
                            {isGuest && visiblePages && currentPage >= visiblePages - 2 && (
                                <div
                                    onClick={() => showGuestSwal(numPages, navigate)}
                                    style={{
                                        position: "absolute",
                                        right: 0,
                                        top: 0,
                                        width: "50%",
                                        height: `${dimensions.height}px`,
                                        zIndex: 20,
                                        cursor: "pointer",
                                    }}
                                    title="Login to read more"
                                />
                            )}

                            {/* Transparent overlay for non-premium users */}
                            {isLimitedUser && visiblePages && currentPage >= visiblePages - 2 && (
                                <div
                                    onClick={() => showPremiumSwal(numPages, navigate)}
                                    style={{
                                        position: "absolute",
                                        right: 0,
                                        top: 0,
                                        width: "50%",
                                        height: `${dimensions.height}px`,
                                        zIndex: 20,
                                        cursor: "pointer",
                                    }}
                                    title="Get Premium to read more"
                                />
                            )}
                        </div>

                        {/* Navigation Controls */}
                        <div className="flex items-center justify-center gap-6 mt-2">
                            <button
                                onClick={goToPrevPage}
                                disabled={currentPage === 0}
                                className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-golden transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <ChevronLeft size={20} className="text-gray-700" />
                            </button>

                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-600 bg-gray-50 px-5 py-2.5 rounded-xl border border-gray-100">
                                <span className="text-golden-dark">{currentPage + 1}</span>
                                <span>/</span>
                                <span>
                                    {isGuest
                                        ? `${Math.min(GUEST_PAGE_LIMIT, numPages)} (Preview)`
                                        : isLimitedUser
                                            ? `${Math.min(FREE_USER_PAGE_LIMIT, numPages)} (Free)`
                                            : numPages}
                                </span>
                            </div>

                            <button
                                onClick={goToNextPage}
                                disabled={!isGuest && currentPage >= numPages - 1}
                                className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-golden transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <ChevronRight size={20} className="text-gray-700" />
                            </button>
                        </div>
                    </>
                )}
            </Document>

            {error && (
                <div className="text-center py-16">
                    <BookOpen size={48} className="text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">{error}</p>
                </div>
            )}
        </div>
    );
};

export default BookReader;
