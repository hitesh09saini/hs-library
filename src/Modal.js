import React, { useEffect } from "react";
import "./index.css";

const Modal = ({ isOpen, onClose, children, closeIcon, closePosition = "top-right" }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
        }
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="hs_modal-overlay" onClick={onClose}>
            <div className="hs_modal-content">
                {/* Close Button (position customizable) */}
                <div className={`hs_close-btn hs_${closePosition}`} onClick={onClose}>
                    {closeIcon || "✖"}
                </div>

                {/* Modal Content */}
                <div className="hs_modal-body">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
