import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import "./index.css";

const SearchableDropdown = React.memo(({
    id,
    label,
    options = [],
    formData = {},
    required = false,
    onSelect = () => { },
    setFormData = () => { },
    onSearch = null,
    disabled = false,
    RenderComponent,
    noResultsFound = "No results found",
    className = "",
    style = {}
}) => {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [results, setResults] = useState(options);
    const [loading, setLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState(null);
    const dropdownRef = useRef(null);
    const debounceTimeout = useRef(null);

    const OptionRenderer = RenderComponent || (({ opt }) => <span>{opt?.label}</span>);
    const displayLabel = useMemo(() => selectedOption?.label || "", [selectedOption]);

    const handleOutsideClick = useCallback((e) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
            setIsOpen(false);
            setSearch("");
        }
    }, []);

    useEffect(() => {
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [handleOutsideClick]);

    const handleSelect = useCallback((value, fullOption) => {
        setFormData((prev) => ({ ...prev, [id]: value }));
        setSelectedOption(fullOption);
        onSelect(fullOption);
        setIsOpen(false);
        setSearch("");
    }, [id, onSelect, setFormData]);

    useEffect(() => {
        const currentValue = formData?.[id];
        if (currentValue && options.length > 0) {
            const match = options.find((opt) => opt?.id === currentValue);
            if (match) setSelectedOption(match);
        }
    }, [formData, id, options]);

    useEffect(() => {
        if (!isOpen) {
            setLoading(false);
            setResults(options);
            setSearch("");
            return;
        }

        if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

        debounceTimeout.current = setTimeout(async () => {
            const term = search.trim().toLowerCase();

            if (term) {
                const localMatches = options.filter(opt =>
                    opt?.label?.toLowerCase().includes(term)
                );
                if (localMatches.length > 0) {
                    setResults(localMatches);
                    setLoading(false);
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
            } else {
                setResults(options);
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(debounceTimeout.current);
    }, [search, isOpen, onSearch, options]);

    return (
        <div className={`hs_container ${className}`} style={style} ref={dropdownRef}>
            {label && (
                <label htmlFor={id} className="hs_label">
                    {label} {required && <span className="hs_required">*</span>}
                </label>
            )}

            <input
                id={id}
                type="text"
                placeholder={`Select ${label}`}
                value={displayLabel}
                readOnly
                disabled={disabled}
                onClick={() => {
                    if (!disabled) {
                        setIsOpen(prev => !prev);
                        setSearch("");
                        setResults(options);
                    }
                }}
                className={`hs_input ${disabled ? "hs_disabled" : "hs_enabled"}`}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={`${id}-listbox`}
            />

            {isOpen && !disabled && (
                <div className="hs_dropdown" role="listbox" id={`${id}-listbox`}>
                    <div className="hs_searchWrapper">
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder={`Search ${label}`}
                            className="hs_searchInput"
                            autoFocus
                            aria-label={`Search ${label}`}
                        />
                    </div>

                    {loading ? (
                        <div className="hs_message">Searching...</div>
                    ) : results.length > 0 ? (
                        results.map(opt => (
                            <div
                                key={opt?.value ?? opt?.id}
                                onClick={() => handleSelect(opt?.value ?? opt?.id, opt)}
                                className="hs_option"
                                role="option"
                                aria-selected={selectedOption?.id === opt?.id}
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        handleSelect(opt?.value ?? opt?.id, opt);
                                    }
                                }}
                            >
                                <OptionRenderer opt={opt} />
                            </div>
                        ))
                    ) : (
                        <div className="hs_message">{noResultsFound}</div>
                    )}
                </div>
            )}
        </div>
    );
});

export default SearchableDropdown;
