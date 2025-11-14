package sena.adso.util;

import com.google.gson.TypeAdapter;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class LocalDateAdapter extends TypeAdapter<LocalDate> {
    private static final DateTimeFormatter F = DateTimeFormatter.ISO_LOCAL_DATE;

    @Override
    public void write(JsonWriter out, LocalDate value) throws IOException {
        if (value == null) { out.nullValue(); return; }
        out.value(value.format(F));
    }

    @Override
    public LocalDate read(JsonReader in) throws IOException {
        String s = in.nextString();
        if (s == null || s.isEmpty()) return null;
        return LocalDate.parse(s, F);
    }
}
