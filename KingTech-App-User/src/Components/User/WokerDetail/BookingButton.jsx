import React from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {useSafeAreaInsets} from "react-native-safe-area-context";
export default function BookingButton(){const insets=useSafeAreaInsets();return <View style={{paddingBottom:insets.bottom}}><TouchableOpacity activeOpacity={0.85} style={{backgroundColor:"#F97316",borderRadius:14,minHeight:52,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10,padding:14}}><Ionicons name="calendar-outline" size={21} color="#fff"/><Text style={{color:"#fff",fontSize:16,fontWeight:"800"}}>Đặt lịch ngay</Text><Ionicons name="arrow-forward" size={19} color="#fff"/></TouchableOpacity></View>}
