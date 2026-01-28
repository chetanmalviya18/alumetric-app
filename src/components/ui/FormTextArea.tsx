import { useState } from "react";
import {
  NativeSyntheticEvent,
  Text,
  TextInput,
  TextInputContentSizeChangeEventData,
  TextInputProps,
  View,
} from "react-native";

interface FormTextAreaProps extends TextInputProps {
  label: string;
}

export const FormTextArea = ({ label, ...props }: FormTextAreaProps) => {
  const [inputHeight, setInputHeight] = useState(0);

  const handleContentSizeChange = (
    event: NativeSyntheticEvent<TextInputContentSizeChangeEventData>,
  ) => {
    setInputHeight(event.nativeEvent.contentSize.height);
  };

  const minHeight = 56;

  return (
    <View className="mb-4 mt-2">
      <Text className="text-base font-semibold text-primary mb-2 ml-1">
        {label}
      </Text>
      <TextInput
        multiline={true}
        onContentSizeChange={handleContentSizeChange}
        style={{ height: Math.max(minHeight, inputHeight) }}
        className="w-full rounded-lg border border-slate-200 bg-white p-4 text-base font-medium text-slate-900 "
        placeholderTextColor="#9ca3af"
        textAlignVertical="top"
        {...props}
      />
    </View>
  );
};
