import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  fields: {
    complaint_source: null, customer_name: null, product_name: null,
    product_strength_grade: null, batch_number: null, manufacturing_date: null,
    expiry_date: null, quantity_affected: null, complaint_type: null,
    complaint_date: null, description: null, initial_severity: null, priority: null,
  },
  riskAssessment: null,
  chatMessages: [],
  status: "idle",
};

const complaintSlice = createSlice({
  name: "complaint",
  initialState,
  reducers: {
    setLoading: (state) => { state.status = "loading"; },
    applyServerState: (state, action) => {
      const { risk_assessment, ...fieldValues } = action.payload;
      state.fields = { ...state.fields, ...fieldValues };
      state.riskAssessment = risk_assessment;
      state.status = "idle";
    },
    addChatMessage: (state, action) => { state.chatMessages.push(action.payload); },
  },
});

export const { setLoading, applyServerState, addChatMessage } = complaintSlice.actions;
export default complaintSlice.reducer;