import { Text, TextInput, TextInputProps, View } from "react-native";

interface FormInputProps extends TextInputProps {
  label: string;
  isOptional?: boolean;
  prefix?: string; // For "+91"
  error?: string;
}

export const FormInput = ({
  label,
  isOptional,
  prefix,
  error,
  ...props
}: FormInputProps) => {
  return (
    <View className="mb-4">
      {/* Label Row */}
      <View className="flex-row justify-between items-center mb-2 ml-1">
        <Text className="text-sm font-semibold text-primary">{label}</Text>
        {isOptional && (
          <View className="bg-slate-100 px-2 py-0.5 rounded-full">
            <Text className="text-[10px] font-bold text-slate-500 uppercase">
              Optional
            </Text>
          </View>
        )}
      </View>

      {/* Input Container */}
      <View className="relative flex-row items-center border border-slate-200 rounded-lg bg-white h-14 focus:border-primary ">
        {prefix && (
          <Text className="pl-4 text-slate-500 font-medium text-base">
            {prefix}
          </Text>
        )}

        <TextInput
          className={`flex-1 text-base font-medium text-slate-900 h-full ${prefix ? "pl-2" : "px-4"}`}
          placeholderTextColor="#9ca3af"
          {...props}
        />
      </View>

      {error && <Text className="text-red-500 text-xs mt-1 ml-1">{error}</Text>}
    </View>
  );
};
