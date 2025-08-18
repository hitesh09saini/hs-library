import React, { useState } from "react";
import { Camera, UserRound, Eye, X } from "lucide-react";
import "./index.css";

const ProfileUpload = ({
    user,
    setUser,
    label = "Upload Photo",
    preview = true,
    required = false,
    disabled = false,
    onUpload = () => { },
    previewIcon = <Eye />,
    uploadIcon = <Camera />,
    profileIcon = <UserRound />
}) => {
    const [uploading, setUploading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState(user?.ProfilePhoto || "");

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);

        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewImage(reader.result);
            setUploading(false);

            // update user state
            setUser((prev) => ({ ...prev, ProfilePhoto: reader.result }));
            // call external upload handler
            onUpload(reader.result);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="hs_profileContainer">
            {label && <p className="hs_label">{label}{required && " *"}</p>}

            <div className={`hs_profileWrapper ${disabled ? "hs_disabled" : ""}`}>
                {/* Profile image or placeholder */}
                <label htmlFor="hs_profileUpload" className="hs_pointer">
                    {previewImage ? (
                        <img
                            src={previewImage}
                            alt="User Avatar"
                            className="hs_profileAvatar"
                        />
                    ) : (
                        <div className="hs_profilePlaceholder">{profileIcon}</div>
                    )}
                </label>

                {/* Upload button */}
                {!disabled && (
                    <label
                        htmlFor="hs_profileUpload"
                        className="hs_uploadLabel"
                        title="Change photo"
                    >
                        {uploadIcon}
                    </label>
                )}

                {/* Preview button */}
                {preview && previewImage && (
                    <div
                        className="hs_eyeBtn"
                        onClick={() => setIsModalOpen(true)}
                        title="View photo"
                    >
                        {previewIcon}
                    </div>
                )}

                {/* Hidden input */}
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hs_uploadInput"
                    id="hs_profileUpload"
                    disabled={disabled}
                />
            </div>

            {uploading && <span className="hs_uploadingText">Uploading...</span>}

            {/* Modal for preview */}
            {isModalOpen && (
                <div
                    className="hs_modalOverlay"
                    onClick={() => setIsModalOpen(false)}
                >
                    <div
                        className="hs_modalContent"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img src={previewImage} alt="Full View" className="hs_modalImage" />
                    </div>
                    <button
                        className="hs_modalCloseBtn"
                        onClick={() => setIsModalOpen(false)}
                    >
                        <X />
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProfileUpload;
