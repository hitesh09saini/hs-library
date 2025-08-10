import React from "react";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import "./index.css";

const SearchableDropdown = ({
    id,
    label,
    options = [],
    formData = {},
    required = false,
    onSelect = () => { },
    setFormData = () => { },
    onSearch = null,
    disabled,
    RenderComponent = ({ opt }) => {
        return <span>{opt?.label}</span>;
    }
}) => {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [results, setResults] = useState(options);
    const [loading, setLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState(null);
    const dropdownRef = useRef(null);

    const displayLabel = useMemo(() => selectedOption?.label || "", [selectedOption]);

    const handleOutsideClick = useCallback((e) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
            setIsOpen(false);
        }
    }, []);

    useEffect(() => {
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [handleOutsideClick]);

    const handleSelect = (value, fullOption) => {
        setFormData((prev) => ({
            ...prev,
            [id]: value,
        }));
        setSelectedOption(fullOption);
        onSelect(fullOption);
        setSearch("");
        setIsOpen(false);
    };

    useEffect(() => {
        const currentValue = formData?.[id];
        if (currentValue && options.length > 0) {
            const match = options.find((opt) => opt?.id === currentValue);
            if (match) setSelectedOption(match);
        }
    }, [formData?.[id], options]);

    useEffect(() => {
        if (!isOpen) return;

        const delayDebounce = setTimeout(async () => {
            const term = search.trim().toLowerCase();

            if (term) {
                const localMatches = options.filter((opt) =>
                    opt?.label.toLowerCase().includes(term)
                );
                if (localMatches.length > 0) {
                    setResults(localMatches);
                    return;
                }
            }
            if (onSearch) {
                setLoading(true);
                try {
                    const fetched = await onSearch(search);
                    setResults(Array.isArray(fetched) ? fetched : []);
                } catch {
                    setResults([]);
                }
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [search, isOpen, onSearch, options]);

    return (
        <div className="hs_container" ref={dropdownRef}>
            <label htmlFor={id} className="hs_label">
                {label}
                {required && <span className="hs_required">*</span>}
            </label>

            <input
                id={id}
                type="text"
                placeholder={`Select ${label}`}
                value={displayLabel}
                readOnly
                disabled={disabled}
                onClick={() => {
                    if (!disabled) {
                        setIsOpen((prev) => !prev);
                        setSearch("");
                        setResults(options);
                    }
                }}
                className={`hs_input ${disabled ? "hs_disabled" : "hs_enabled"}`}
            />

            {isOpen && !disabled && (
                <div className="hs_dropdown">
                    <div className="hs_searchWrapper">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={`Search ${label}`}
                            className="hs_searchInput"
                            autoFocus
                        />
                    </div>

                    {loading ? (
                        <div className="hs_message">Searching...</div>
                    ) : results?.length > 0 ? (
                        results.map((opt) => (
                            <div
                                key={opt?.value}
                                onClick={() => handleSelect(opt?.value, opt)}
                                className="hs_option"
                            >
                                <RenderComponent opt={opt} />
                            </div>
                        ))
                    ) : (
                        <div className="hs_message">No results found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchableDropdown;
