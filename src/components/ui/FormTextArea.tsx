import { Text, TextInput, TextInputProps, View } from "react-native";

interface FormTextAreaProps extends TextInputProps {
  label: string;
}

export const FormTextArea = ({ label, ...props }: FormTextAreaProps) => {
  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-primary mb-2 ml-1">
        {label}
      </Text>
      <TextInput
        multiline
        className="w-full min-h-[120px] rounded-lg border border-slate-200 bg-white p-4 text-base font-medium text-slate-900 focus:border-primary text-top"
        placeholderTextColor="#9ca3af"
        textAlignVertical="top"
        {...props}
      />
    </View>
  );
};
