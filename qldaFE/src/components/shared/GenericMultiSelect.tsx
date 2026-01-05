import React from 'react';
import { Select } from 'antd';

const { Option } = Select;

interface GenericMultiSelectProps<T extends Record<string, any>> {
    options: T[];
    valueKey: keyof T;
    labelKey: keyof T;
    value?: (string | number)[];
    onChange: (value: (string | number)[]) => void;
    placeholder?: string;
    loading?: boolean;
    renderOption?: (item: T) => React.ReactNode;
    searchFields?: (keyof T)[]; // Các field để tìm kiếm
    maxTagCount?: number | 'responsive'; // Giới hạn số tag hiển thị
    disabled: boolean
}

export function GenericMultiSelect<T extends Record<string, any>>({
    options,
    valueKey,
    labelKey,
    value,
    onChange,
    placeholder = "Vui lòng chọn",
    loading = false,
    renderOption,
    searchFields,
    maxTagCount = 'responsive',
    disabled = false
}: GenericMultiSelectProps<T>) {
    return (
        <Select
            mode="multiple"
            allowClear
            showSearch
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            loading={loading}
            size='large'
            disabled={disabled}
            style={{ width: '100%' }}
            maxTagCount={maxTagCount}
            optionFilterProp="children"
            getPopupContainer={(triggerNode) => triggerNode.parentElement}
            filterOption={(input, option) => {
                const searchText = input.toLowerCase().trim();

                // Tìm kiếm theo label mặc định
                const label = String(option?.label ?? '').toLowerCase();
                if (label.includes(searchText)) {
                    return true;
                }

                // Nếu có searchFields, tìm kiếm thêm trong các field đó
                if (searchFields && option?.item) {
                    return searchFields.some(field => {
                        const fieldValue = String(option.item[field] ?? '').toLowerCase();
                        return fieldValue.includes(searchText);
                    });
                }

                return false;
            }}
            filterSort={(optionA, optionB) =>
                String(optionA?.label ?? '')
                    .toLowerCase()
                    .localeCompare(String(optionB?.label ?? '').toLowerCase())
            }
        >
            {options.map((item) => (
                <Option
                    key={String(item[valueKey])}
                    value={item[valueKey]}
                    label={String(item[labelKey])}
                    item={item} // Lưu item để dùng trong filterOption
                >
                    {renderOption ? renderOption(item) : String(item[labelKey])}
                </Option>
            ))}
        </Select>
    );
}