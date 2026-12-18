import React from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Section,{common as s} from "./Section";
export default function Services({services=[]}){return <Section title="Dịch vụ cung cấp" icon="briefcase-outline"><View style={{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between",rowGap:10}}>{services.map((v,i)=><View key={i} style={[s.card,{width:"48%",alignItems:"center",gap:10}]}><View style={[s.icon,{width:64,height:64}]}>{v.icon?<Image source={{uri:`data:image/jpeg;base64,${v.icon}`}} style={{width:46,height:46}} resizeMode="contain"/>:<Ionicons name="construct-outline" size={30} color="#F97316"/>}</View><Text style={[s.value,{textAlign:"center"}]}>{v.name_service}</Text></View>)}</View></Section>}
